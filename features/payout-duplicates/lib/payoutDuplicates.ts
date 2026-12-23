import { isErr, ok, type Result } from "@/core/result/result";
import { reviewBatchOverlap } from "@/features/payout-duplicates/lib/batch-overlap";
import { fingerprintPayouts } from "@/features/payout-duplicates/lib/payout-fingerprint";
import type {
  PayoutDuplicatesErrorCode,
  RawPayoutDocument,
  ReviewFailure,
  ReviewResult
} from "@/features/payout-duplicates/types";

/** Fingerprint both batches, then review overlap. Never throws for expected input. */
export function runPayoutDuplicates(
  input: RawPayoutDocument
): Result<ReviewResult, PayoutDuplicatesErrorCode, ReviewFailure> {
  const fingerprints = fingerprintPayouts(input);
  if (isErr(fingerprints)) return fingerprints;

  const overlap = reviewBatchOverlap(fingerprints.value);
  const network = fingerprints.value[0]?.normalized.network ?? null;

  return ok({
    outcome: "compared",
    network,
    earlierBatchId: input.earlier.id,
    nextBatchId: input.next.id,
    fingerprints: fingerprints.value,
    overlap,
    limitation: null
  });
}
