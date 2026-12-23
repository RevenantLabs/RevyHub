import type {
  AnnotatedRow,
  ExactMatch,
  IntentionalRepeat,
  OverlapReview,
  PayoutFingerprint,
  ReferenceConflict,
  SourceRef,
  UnmatchedRow
} from "@/features/payout-duplicates/types";

function sourceKey(source: SourceRef): string {
  return source.path;
}

function changedFields(earlier: PayoutFingerprint, next: PayoutFingerprint): string[] {
  const fields: string[] = [];
  if (earlier.normalized.destination !== next.normalized.destination) fields.push("destination");
  if (earlier.normalized.network !== next.normalized.network) fields.push("network");
  if (earlier.normalized.memoType !== next.normalized.memoType) fields.push("memoType");
  if (earlier.normalized.assetKey !== next.normalized.assetKey) fields.push("issuer");
  if (earlier.normalized.amount !== next.normalized.amount) fields.push("amount");
  return fields;
}

function occurrenceInBatch(rows: PayoutFingerprint[], row: PayoutFingerprint): number {
  return rows.filter((item) => item.key === row.key).findIndex((item) => item.source.path === row.source.path) + 1;
}

/**
 * Pair exact fingerprints one to one, then separate reused references whose
 * payment identity changed from extra copies of the same payment.
 *
 * Every input row is retained. Nothing is deleted or merged.
 */
export function reviewBatchOverlap(fingerprints: PayoutFingerprint[]): OverlapReview {
  const earlier = fingerprints.filter((row) => row.source.batchRole === "earlier");
  const next = fingerprints.filter((row) => row.source.batchRole === "next");

  const unusedEarlier = new Map<string, PayoutFingerprint[]>();
  for (const row of earlier) {
    const queue = unusedEarlier.get(row.key) ?? [];
    queue.push(row);
    unusedEarlier.set(row.key, queue);
  }

  const exactMatches: ExactMatch[] = [];
  const pairedEarlier = new Set<string>();
  const leftoverNext: PayoutFingerprint[] = [];

  for (const row of next) {
    const match = unusedEarlier.get(row.key)?.shift();
    if (match) {
      exactMatches.push({
        kind: "exact_match",
        key: row.key,
        earlier: match.source,
        next: row.source,
        earlierReference: match.reference,
        nextReference: row.reference
      });
      pairedEarlier.add(sourceKey(match.source));
    } else {
      leftoverNext.push(row);
    }
  }

  const earlierKeys = new Set(earlier.map((row) => row.key));
  const earlierByReference = new Map<string, PayoutFingerprint[]>();
  for (const row of earlier) {
    if (!row.reference) continue;
    const list = earlierByReference.get(row.reference) ?? [];
    list.push(row);
    earlierByReference.set(row.reference, list);
  }

  const referenceConflicts: ReferenceConflict[] = [];
  const intentionalRepeats: IntentionalRepeat[] = [];
  const unmatchedNext: UnmatchedRow[] = [];
  const statusByPath = new Map<string, AnnotatedRow["status"]>();

  for (const match of exactMatches) {
    statusByPath.set(match.earlier.path, "exact_match");
    statusByPath.set(match.next.path, "exact_match");
  }

  for (const row of leftoverNext) {
    const sameReference = row.reference ? earlierByReference.get(row.reference) ?? [] : [];
    const referenceChanged = sameReference.some((candidate) => candidate.key !== row.key);
    const fingerprintSeenEarlier = earlierKeys.has(row.key);
    const extraCopyInNext = occurrenceInBatch(next, row) > 1;

    if (fingerprintSeenEarlier || extraCopyInNext) {
      const paired = exactMatches.find((match) => match.key === row.key)?.earlier ?? null;
      intentionalRepeats.push({
        kind: "intentional_repeat",
        key: row.key,
        source: row.source,
        pairedEarlier: paired,
        occurrenceInBatch: occurrenceInBatch(next, row)
      });
      statusByPath.set(row.source.path, "intentional_repeat");
      continue;
    }

    if (referenceChanged && row.reference) {
      const counterpart = sameReference.find((candidate) => candidate.key !== row.key) ?? sameReference[0];
      referenceConflicts.push({
        kind: "reference_conflict",
        reference: row.reference,
        earlier: counterpart.source,
        next: row.source,
        earlierKey: counterpart.key,
        nextKey: row.key,
        changedFields: changedFields(counterpart, row)
      });
      statusByPath.set(row.source.path, "reference_conflict");
      const earlierStatus = statusByPath.get(counterpart.source.path);
      if (!earlierStatus || earlierStatus === "unmatched_earlier") {
        statusByPath.set(counterpart.source.path, "reference_conflict");
      }
      continue;
    }

    unmatchedNext.push({ kind: "unmatched_next", key: row.key, source: row.source });
    statusByPath.set(row.source.path, "unmatched_next");
  }

  const unmatchedEarlier: UnmatchedRow[] = [];
  for (const row of earlier) {
    if (pairedEarlier.has(row.source.path)) continue;
    if (statusByPath.get(row.source.path) === "reference_conflict") continue;
    unmatchedEarlier.push({ kind: "unmatched_earlier", key: row.key, source: row.source });
    statusByPath.set(row.source.path, "unmatched_earlier");
  }

  const annotatedRows: AnnotatedRow[] = fingerprints.map((fingerprint) => ({
    fingerprint,
    status: statusByPath.get(fingerprint.source.path) ?? "unmatched_next"
  }));

  return {
    exactMatches,
    referenceConflicts,
    intentionalRepeats,
    unmatchedEarlier,
    unmatchedNext,
    annotatedRows,
    retainedRowCount: fingerprints.length
  };
}
