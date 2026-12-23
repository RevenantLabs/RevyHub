import { joinKey, paymentDomId } from "@/features/settlement-delay/lib/identity";
import { delayMs } from "@/features/settlement-delay/lib/timestamps";
import type {
  ConfirmationRecord,
  Exclusion,
  JoinedPayment,
  ParsedRecords,
  SubmissionRecord
} from "@/features/settlement-delay/types";

function compareMs(left: string, right: string): number {
  const delta = BigInt(left) - BigInt(right);
  if (delta < 0n) return -1;
  if (delta > 0n) return 1;
  return 0;
}

function uniqueIssuers(
  submissions: readonly SubmissionRecord[],
  confirmation: ConfirmationRecord | null
): string[] {
  const seen = new Set<string>();
  const issuers: string[] = [];

  for (const row of submissions) {
    if (row.assetIssuer && !seen.has(row.assetIssuer)) {
      seen.add(row.assetIssuer);
      issuers.push(row.assetIssuer);
    }
  }

  if (confirmation?.assetIssuer && !seen.has(confirmation.assetIssuer)) {
    issuers.push(confirmation.assetIssuer);
  }

  return issuers;
}

function sortSubmissions(rows: SubmissionRecord[]): SubmissionRecord[] {
  return [...rows].sort((left, right) => {
    const byTime = compareMs(left.submittedAtMs, right.submittedAtMs);
    return byTime !== 0 ? byTime : left.index - right.index;
  });
}

/**
 * Picks one confirmation per identity.
 *
 * Extra confirmation rows for the same network and hash are exclusions, not
 * extra samples: counting them twice would shrink every percentile.
 */
function pickConfirmation(rows: ConfirmationRecord[]): {
  kept: ConfirmationRecord | null;
  duplicates: ConfirmationRecord[];
} {
  if (!rows.length) return { kept: null, duplicates: [] };

  const ordered = [...rows].sort((left, right) => {
    const byTime = compareMs(left.confirmedAtMs, right.confirmedAtMs);
    return byTime !== 0 ? byTime : left.index - right.index;
  });

  return { kept: ordered[0], duplicates: ordered.slice(1) };
}

function buildPayment(
  network: string,
  hash: string,
  submissions: SubmissionRecord[],
  confirmations: ConfirmationRecord[]
): JoinedPayment {
  const orderedSubmissions = sortSubmissions(submissions);
  const { kept, duplicates } = pickConfirmation(confirmations);
  const exclusions: Exclusion[] = duplicates.map((row) => ({
    reason: "duplicate_confirmation" as const,
    collection: "confirmations" as const,
    index: row.index
  }));

  const first = orderedSubmissions[0] ?? null;
  const last = orderedSubmissions[orderedSubmissions.length - 1] ?? null;

  let firstAttemptDelayMs: string | null = null;
  let lastAttemptDelayMs: string | null = null;
  let firstDelayValid = false;
  let lastDelayValid = false;

  if (kept && first && last) {
    firstAttemptDelayMs = delayMs(kept.confirmedAtMs, first.submittedAtMs);
    lastAttemptDelayMs = delayMs(kept.confirmedAtMs, last.submittedAtMs);
    firstDelayValid = BigInt(firstAttemptDelayMs) >= 0n;
    lastDelayValid = BigInt(lastAttemptDelayMs) >= 0n;

    if (!firstDelayValid) {
      exclusions.push({
        reason: "negative_first_delay",
        collection: "confirmations",
        index: kept.index
      });
    }
    if (!lastDelayValid) {
      exclusions.push({
        reason: "negative_last_delay",
        collection: "confirmations",
        index: kept.index
      });
    }
  }

  let status: JoinedPayment["status"] = "confirmed";
  if (!kept && orderedSubmissions.length) status = "missing_confirmation";
  if (kept && !orderedSubmissions.length) status = "orphan_confirmation";

  return {
    id: paymentDomId(network, hash),
    network,
    hash,
    submissions: orderedSubmissions,
    confirmation: kept,
    duplicateConfirmations: duplicates,
    status,
    firstSubmittedAt: first?.submittedAt ?? null,
    lastSubmittedAt: last?.submittedAt ?? null,
    firstAttemptDelayMs,
    lastAttemptDelayMs,
    firstDelayValid,
    lastDelayValid,
    assetIssuers: uniqueIssuers(orderedSubmissions, kept),
    exclusions
  };
}

/**
 * Correlates submissions and confirmations by network and transaction hash.
 *
 * Retry submissions stay on the payment. Confirmations are not duplicated:
 * one identity contributes at most one confirmation to the delay sample.
 */
export function joinConfirmations(records: ParsedRecords): JoinedPayment[] {
  const groups = new Map<
    string,
    { network: string; hash: string; submissions: SubmissionRecord[]; confirmations: ConfirmationRecord[] }
  >();

  const touch = (network: string, hash: string) => {
    const key = joinKey(network, hash);
    const existing = groups.get(key);
    if (existing) return existing;
    const created = { network, hash, submissions: [], confirmations: [] };
    groups.set(key, created);
    return created;
  };

  for (const submission of records.submissions) {
    const group = touch(submission.network, submission.hash);
    group.submissions.push(submission);
  }

  for (const confirmation of records.confirmations) {
    const group = touch(confirmation.network, confirmation.hash);
    if (!group.submissions.length && !group.confirmations.length) {
      group.hash = confirmation.hash;
    }
    group.confirmations.push(confirmation);
  }

  return [...groups.values()].map((group) =>
    buildPayment(group.network, group.hash, group.submissions, group.confirmations)
  );
}
