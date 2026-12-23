import { deploymentSource, deploymentWasmHash, installationSource } from "@/features/deployment-inventory/lib/deployment-records";
import type {
  DeploymentRecord,
  IndexedInventory,
  InstallationRecord,
  InventoryFinding,
  SourceRef
} from "@/features/deployment-inventory/types";

function uniqueIds(ids: string[]): string[] {
  return [...new Set(ids)];
}

function hashesForPhase(deployments: DeploymentRecord[], phase: "deployment" | "current"): Map<string, DeploymentRecord[]> {
  const map = new Map<string, DeploymentRecord[]>();
  for (const row of deployments) {
    const hash = phase === "deployment" ? deploymentWasmHash(row) : row.currentWasmHash;
    if (!hash) continue;
    const list = map.get(hash) ?? [];
    list.push(row);
    map.set(hash, list);
  }
  return map;
}

function installationsByHash(installations: InstallationRecord[]): Map<string, InstallationRecord[]> {
  const map = new Map<string, InstallationRecord[]>();
  for (const row of installations) {
    const list = map.get(row.wasmHash) ?? [];
    list.push(row);
    map.set(row.wasmHash, list);
  }
  return map;
}

/**
 * Joins deployments to supplied installation records.
 *
 * Deployment-time hashes and current hashes are indexed separately so an
 * upgrade is never mistaken for the code the contract was created with.
 */
export function joinCodeReuse(indexed: IndexedInventory): InventoryFinding[] {
  const findings: InventoryFinding[] = [];
  const byContract = new Map<string, DeploymentRecord[]>();
  for (const row of indexed.deployments) {
    const list = byContract.get(row.contractId) ?? [];
    list.push(row);
    byContract.set(row.contractId, list);
  }

  for (const [contractId, rows] of byContract) {
    if (rows.length < 2) continue;
    const signatures = new Set(
      rows.map((row) => `${row.ledger}|${JSON.stringify(row.executable)}|${row.currentWasmHash ?? ""}`)
    );
    if (signatures.size > 1) {
      findings.push({
        kind: "conflict",
        conflict: "duplicate_contract",
        contractId,
        sources: rows.map(deploymentSource)
      });
    }
  }

  const byHash = installationsByHash(indexed.installations);
  for (const [wasmHash, rows] of byHash) {
    const ledgers = new Set(rows.map((row) => row.ledger));
    if (ledgers.size > 1) {
      findings.push({
        kind: "conflict",
        conflict: "installation_ledger",
        wasmHash,
        sources: rows.map(installationSource)
      });
    }
  }

  for (const phase of ["deployment", "current"] as const) {
    for (const [wasmHash, rows] of hashesForPhase(indexed.deployments, phase)) {
      const ids = uniqueIds(rows.map((row) => row.contractId));
      if (ids.length >= 2) {
        const sources: SourceRef[] = [
          ...rows.map(deploymentSource),
          ...(byHash.get(wasmHash) ?? []).map(installationSource)
        ];
        findings.push({ kind: "reuse", wasmHash, phase, contractIds: ids, sources });
      }
    }
  }

  const referenced = new Set<string>();
  for (const row of indexed.deployments) {
    const deployed = deploymentWasmHash(row);
    if (deployed) referenced.add(deployed);
    if (row.currentWasmHash) referenced.add(row.currentWasmHash);

    if (row.executable.variant === "wasm") {
      if (!row.currentWasmHash) {
        findings.push({
          kind: "current_code_unknown",
          contractId: row.contractId,
          sources: [deploymentSource(row)]
        });
      } else if (row.currentWasmHash !== row.executable.wasmHash) {
        findings.push({
          kind: "code_changed",
          contractId: row.contractId,
          deploymentHash: row.executable.wasmHash,
          currentHash: row.currentWasmHash,
          sources: [deploymentSource(row)]
        });
      }

      const phases: { phase: "deployment" | "current"; hash: string }[] = [
        { phase: "deployment", hash: row.executable.wasmHash }
      ];
      if (row.currentWasmHash && row.currentWasmHash !== row.executable.wasmHash) {
        phases.push({ phase: "current", hash: row.currentWasmHash });
      }
      for (const { phase, hash } of phases) {
        if (!byHash.has(hash)) {
          findings.push({
            kind: "missing_installation",
            wasmHash: hash,
            phase,
            contractId: row.contractId,
            sources: [deploymentSource(row)]
          });
        }
      }
    }
  }

  for (const row of indexed.installations) {
    if (!referenced.has(row.wasmHash)) {
      findings.push({
        kind: "orphan_installation",
        wasmHash: row.wasmHash,
        sources: [installationSource(row)]
      });
    }
  }

  return findings;
}

export function countFindings(findings: InventoryFinding[], kind: InventoryFinding["kind"]): number {
  return findings.filter((finding) => finding.kind === kind).length;
}
