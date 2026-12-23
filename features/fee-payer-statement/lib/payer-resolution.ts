import { normalizeRecords } from "@/features/fee-payer-statement/lib/records";
import type {
  Exclusion,
  IncompleteReason,
  IncompleteRecord,
  NormalizedRecord,
  PayerResolution,
  ResolvedCharge,
  ValidationIssue
} from "@/features/fee-payer-statement/types";

/**
 * Effective fee payer for one normalized record.
 *
 * Horizon's `fee_account` is authoritative when present. A classic transaction
 * falls back to `source_account`. A fee bump never falls back to the inner
 * source: that account authorized the operations and did not pay the fee.
 */
export function effectivePayer(record: NormalizedRecord): string | null {
  if (record.feeAccount) return record.feeAccount;
  if (record.kind === "classic") return record.sourceAccount;
  return null;
}

function incompleteReasons(record: NormalizedRecord, payer: string | null): IncompleteReason[] {
  const reasons: IncompleteReason[] = [];
  if (!record.outerIdentity) reasons.push("missing_outer_identity");
  if (!payer) reasons.push("missing_payer");
  if (record.feeCharged === null) reasons.push("missing_fee_charged");
  if (!record.utcDay || !record.createdAt) reasons.push("missing_created_at");
  if (record.successful === null) reasons.push("missing_successful");
  return reasons;
}

function preferRecord(current: NormalizedRecord, candidate: NormalizedRecord): NormalizedRecord {
  if (current.kind !== "fee_bump_outer" && candidate.kind === "fee_bump_outer") return candidate;
  if (current.feeCharged === null && candidate.feeCharged !== null) return candidate;
  if (!current.feeAccount && candidate.feeAccount) return candidate;
  return current;
}

function mergeGroup(group: NormalizedRecord[]): {
  kept: NormalizedRecord;
  exclusions: Exclusion[];
  conflict: IncompleteReason[];
} {
  const sorted = [...group].sort((left, right) => left.row - right.row);
  let kept = sorted[0];
  for (const record of sorted.slice(1)) {
    kept = preferRecord(kept, record);
  }

  const fees = new Set(
    sorted.map((record) => record.feeCharged).filter((value): value is string => value !== null)
  );
  const payers = new Set(
    sorted
      .map((record) => effectivePayer(record))
      .filter((value): value is string => value !== null)
  );

  const conflict: IncompleteReason[] = [];
  if (fees.size > 1) conflict.push("conflicting_fee_charged");
  if (payers.size > 1) conflict.push("conflicting_payer");

  const exclusions: Exclusion[] = sorted
    .filter((record) => record.row !== kept.row)
    .map((record) => ({
      row: record.row,
      hash: record.hash,
      keptRow: kept.row,
      outerIdentity: kept.outerIdentity ?? record.hash,
      reason:
        record.kind !== kept.kind || record.hash !== kept.hash
          ? "inner_outer_pair"
          : "duplicate_identity"
    }));

  // Fill gaps on the kept record from siblings without ever adding amounts.
  const feeCharged =
    kept.feeCharged ?? sorted.find((record) => record.feeCharged !== null)?.feeCharged ?? null;
  const feeAccount =
    kept.feeAccount ?? sorted.find((record) => record.feeAccount)?.feeAccount ?? null;
  const sourceAccount =
    kept.sourceAccount ?? sorted.find((record) => record.sourceAccount)?.sourceAccount ?? null;
  const createdAt =
    kept.createdAt ?? sorted.find((record) => record.createdAt)?.createdAt ?? null;
  const utcDay = kept.utcDay ?? sorted.find((record) => record.utcDay)?.utcDay ?? null;
  const successful =
    kept.successful ?? sorted.find((record) => record.successful !== null)?.successful ?? null;
  const network = kept.network ?? sorted.find((record) => record.network)?.network ?? null;
  const outerIdentity =
    kept.outerIdentity ?? sorted.find((record) => record.outerIdentity)?.outerIdentity ?? null;

  return {
    kept: {
      ...kept,
      feeCharged,
      feeAccount,
      sourceAccount,
      createdAt,
      utcDay,
      successful,
      network,
      outerIdentity
    },
    exclusions,
    conflict
  };
}

/**
 * Identifies the effective fee payer for every supported record and
 * deduplicates on the outer transaction identity.
 *
 * Inner and outer views of the same fee bump share one identity. Their
 * `fee_charged` values are never added together.
 */
export function resolvePayers(rawRecords: unknown[]): {
  resolution: PayerResolution;
  issues: ValidationIssue[];
} {
  const { records, issues } = normalizeRecords(rawRecords);
  if (issues.length) {
    return {
      resolution: { resolved: [], incomplete: [], exclusions: [], normalized: records },
      issues
    };
  }

  const groups = new Map<string, NormalizedRecord[]>();
  const unresolved: NormalizedRecord[] = [];

  for (const record of records) {
    if (!record.outerIdentity) {
      unresolved.push(record);
      continue;
    }
    const list = groups.get(record.outerIdentity) ?? [];
    list.push(record);
    groups.set(record.outerIdentity, list);
  }

  const resolved: ResolvedCharge[] = [];
  const incomplete: IncompleteRecord[] = [];
  const exclusions: Exclusion[] = [];

  for (const record of unresolved) {
    incomplete.push({
      row: record.row,
      hash: record.hash,
      outerIdentity: record.outerIdentity,
      reasons: incompleteReasons(record, effectivePayer(record))
    });
  }

  for (const group of groups.values()) {
    const merged = mergeGroup(group);
    exclusions.push(...merged.exclusions);

    const payer = effectivePayer(merged.kept);
    const reasons = [...incompleteReasons(merged.kept, payer), ...merged.conflict];

    if (reasons.length) {
      incomplete.push({
        row: merged.kept.row,
        hash: merged.kept.hash,
        outerIdentity: merged.kept.outerIdentity,
        reasons
      });
      continue;
    }

    resolved.push({
      row: merged.kept.row,
      sourceRows: group.map((record) => record.row).sort((left, right) => left - right),
      hash: merged.kept.hash,
      outerIdentity: merged.kept.outerIdentity as string,
      kind: merged.kept.kind,
      payer: payer as string,
      innerSource: merged.kept.kind === "classic" ? null : merged.kept.sourceAccount,
      feeCharged: merged.kept.feeCharged as string,
      createdAt: merged.kept.createdAt as string,
      utcDay: merged.kept.utcDay as string,
      successful: merged.kept.successful as boolean,
      network: merged.kept.network
    });
  }

  resolved.sort((left, right) => left.row - right.row);
  incomplete.sort((left, right) => left.row - right.row);
  exclusions.sort((left, right) => left.row - right.row);

  return {
    resolution: { resolved, incomplete, exclusions, normalized: records },
    issues: []
  };
}
