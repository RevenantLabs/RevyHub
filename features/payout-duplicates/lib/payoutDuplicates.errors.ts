import type { PayoutDuplicatesErrorCode, ReviewFailure } from "@/features/payout-duplicates/types";

/** Maps unexpected local failures onto this tool's codes without echoing input. */
export function toPayoutDuplicatesFailure(error: unknown): ReviewFailure {
  const code: PayoutDuplicatesErrorCode =
    error instanceof RangeError ? "input_too_large" : "unexpected_failure";
  return { code, issues: [{ path: "document", code }] };
}
