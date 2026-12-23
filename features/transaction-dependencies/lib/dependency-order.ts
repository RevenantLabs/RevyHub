import { artifactKey } from "@/features/transaction-dependencies/lib/identity";
import type {
  Artifact,
  DecodedDocument,
  DependencyEdge,
  DependencyOrderResult,
  DraftRequirements,
  ExtractedRequirement,
  LedgerEvidence,
  UnresolvedKind,
  UnresolvedPrerequisite
} from "@/features/transaction-dependencies/types";

function producedKey(artifact: Artifact): string {
  return artifactKey(artifact);
}

function requirementArtifact(requirement: ExtractedRequirement): Artifact | null {
  if (requirement.kind === "account_absent") return null;
  if (
    requirement.kind === "source_trustline" ||
    requirement.kind === "destination_trustline" ||
    requirement.kind === "trustline_exists"
  ) {
    return {
      kind: "trustline",
      account: requirement.account,
      assetKey: requirement.asset?.key ?? ""
    };
  }
  return { kind: "account", account: requirement.account };
}

function evidenceHas(evidence: LedgerEvidence, artifact: Artifact): boolean {
  if (artifact.kind === "account") return evidence.accounts.includes(artifact.account);
  return evidence.trustlines.some(
    (line) => line.account === artifact.account && line.asset.key === artifact.assetKey
  );
}

function missingKind(requirement: ExtractedRequirement, evidencePresent: boolean): UnresolvedKind {
  const trustline =
    requirement.kind === "source_trustline" ||
    requirement.kind === "destination_trustline" ||
    requirement.kind === "trustline_exists";
  if (!evidencePresent) return trustline ? "incomplete_trustline" : "incomplete_account";
  return trustline ? "missing_trustline" : "missing_account";
}

function unresolved(
  kind: UnresolvedKind,
  draftId: string,
  requirement: ExtractedRequirement
): UnresolvedPrerequisite {
  return {
    kind,
    draftId,
    operationIndex: requirement.operationIndex,
    account: requirement.account,
    asset: requirement.asset
  };
}

/**
 * Builds a dependency graph over drafts and returns a stable order.
 *
 * A cycle is reported and left unordered. Draft-internal operation order is
 * not an input to this sort — drafts move as whole units.
 */
export function orderDrafts(
  drafts: readonly DraftRequirements[],
  document: DecodedDocument
): DependencyOrderResult {
  const evidence = document.evidence;
  const producers = new Map<string, string[]>();
  const unresolvedItems: UnresolvedPrerequisite[] = [];
  const edges: DependencyEdge[] = [];

  for (const draft of drafts) {
    for (const production of draft.produces) {
      const key = producedKey(production.artifact);
      const list = producers.get(key) ?? [];
      list.push(draft.id);
      producers.set(key, list);
    }
  }

  for (const draft of drafts) {
    for (const requirement of draft.requires) {
      if (requirement.kind === "account_absent") {
        if (evidence.present && evidence.accounts.includes(requirement.account)) {
          unresolvedItems.push(unresolved("account_already_exists", draft.id, requirement));
        }
        const creators = producers.get(`account:${requirement.account}`) ?? [];
        if (creators.length > 1) {
          unresolvedItems.push(unresolved("duplicate_producer", draft.id, requirement));
        }
        continue;
      }

      const artifact = requirementArtifact(requirement);
      if (!artifact) continue;

      if (evidence.present && evidenceHas(evidence, artifact)) continue;

      const creators = producers.get(producedKey(artifact)) ?? [];
      const others = creators.filter((id) => id !== draft.id);

      if (creators.length > 1) {
        unresolvedItems.push(unresolved("duplicate_producer", draft.id, requirement));
        continue;
      }

      if (others.length === 1) {
        const reason = artifact.kind === "account" ? "account" : "trustline";
        edges.push({
          from: others[0],
          to: draft.id,
          reason,
          account: requirement.account,
          asset: requirement.asset
        });
        continue;
      }

      if (creators.includes(draft.id)) continue;

      unresolvedItems.push(unresolved(missingKind(requirement, evidence.present), draft.id, requirement));
    }
  }

  const uniqueEdges = dedupeEdges(edges);
  const { ordered, leftover } = kahn(drafts, uniqueEdges);
  const cycles = leftover.length ? findCycles(leftover, uniqueEdges) : [];
  const cyclic = new Set(cycles.flat());
  const unresolvedDrafts = new Set(unresolvedItems.map((item) => item.draftId));

  const blocked = drafts
    .map((draft) => draft.id)
    .filter((id) => !ordered.includes(id) && !cyclic.has(id));

  const satisfiable = ordered.filter((id) => !unresolvedDrafts.has(id) && !dependsOnUnready(id, uniqueEdges, unresolvedDrafts, cyclic));

  return {
    ordered: satisfiable,
    cycles,
    unresolved: uniqueUnresolved(unresolvedItems),
    blocked: [...new Set([...blocked, ...ordered.filter((id) => !satisfiable.includes(id))])],
    edges: uniqueEdges
  };
}

function dependsOnUnready(
  id: string,
  edges: DependencyEdge[],
  unresolvedDrafts: Set<string>,
  cyclic: Set<string>
): boolean {
  const incoming = edges.filter((edge) => edge.to === id);
  return incoming.some((edge) => unresolvedDrafts.has(edge.from) || cyclic.has(edge.from));
}

function dedupeEdges(edges: DependencyEdge[]): DependencyEdge[] {
  const seen = new Set<string>();
  const unique: DependencyEdge[] = [];
  for (const edge of edges) {
    const key = `${edge.from}->${edge.to}:${edge.reason}:${edge.account}:${edge.asset?.key ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(edge);
  }
  return unique;
}

function uniqueUnresolved(items: UnresolvedPrerequisite[]): UnresolvedPrerequisite[] {
  const seen = new Set<string>();
  const unique: UnresolvedPrerequisite[] = [];
  for (const item of items) {
    const key = `${item.kind}:${item.draftId}:${item.operationIndex}:${item.account}:${item.asset?.key ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(item);
  }
  return unique;
}

function kahn(
  drafts: readonly DraftRequirements[],
  edges: DependencyEdge[]
): { ordered: string[]; leftover: string[] } {
  const ids = drafts.map((draft) => draft.id);
  const indexOf = new Map(drafts.map((draft) => [draft.id, draft.index]));
  const indegree = new Map(ids.map((id) => [id, 0]));
  const outgoing = new Map(ids.map((id) => [id, [] as string[]]));

  for (const edge of edges) {
    if (!indegree.has(edge.from) || !indegree.has(edge.to)) continue;
    outgoing.get(edge.from)?.push(edge.to);
    indegree.set(edge.to, (indegree.get(edge.to) ?? 0) + 1);
  }

  const ready = ids.filter((id) => (indegree.get(id) ?? 0) === 0);
  ready.sort((a, b) => (indexOf.get(a) ?? 0) - (indexOf.get(b) ?? 0));

  const ordered: string[] = [];
  while (ready.length) {
    const id = ready.shift() as string;
    ordered.push(id);
    for (const next of outgoing.get(id) ?? []) {
      const nextDegree = (indegree.get(next) ?? 0) - 1;
      indegree.set(next, nextDegree);
      if (nextDegree === 0) {
        ready.push(next);
        ready.sort((a, b) => (indexOf.get(a) ?? 0) - (indexOf.get(b) ?? 0));
      }
    }
  }

  const leftover = ids.filter((id) => !ordered.includes(id));
  return { ordered, leftover };
}

function findCycles(leftover: string[], edges: DependencyEdge[]): string[][] {
  const allowed = new Set(leftover);
  const outgoing = new Map<string, string[]>();
  for (const id of leftover) outgoing.set(id, []);
  for (const edge of edges) {
    if (allowed.has(edge.from) && allowed.has(edge.to)) outgoing.get(edge.from)?.push(edge.to);
  }

  const cycles: string[][] = [];
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const stack: string[] = [];

  function walk(id: string) {
    visiting.add(id);
    stack.push(id);
    for (const next of outgoing.get(id) ?? []) {
      if (visiting.has(next)) {
        const start = stack.indexOf(next);
        const cycle = stack.slice(start);
        const key = [...cycle].sort().join("|");
        if (!cycles.some((entry) => [...entry].sort().join("|") === key)) cycles.push(cycle);
        continue;
      }
      if (!visited.has(next)) walk(next);
    }
    stack.pop();
    visiting.delete(id);
    visited.add(id);
  }

  for (const id of leftover) {
    if (!visited.has(id)) walk(id);
  }

  return cycles;
}
