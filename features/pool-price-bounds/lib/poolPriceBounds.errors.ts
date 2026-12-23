import type { PoolPriceBoundsErrorCode, ReviewFailure } from "@/features/pool-price-bounds/types";

/** Maps unexpected local failures onto this tool's codes without echoing input. */
export function toPoolPriceBoundsFailure(error: unknown): ReviewFailure {
  const code: PoolPriceBoundsErrorCode =
    error instanceof RangeError ? "input_too_large" : "unexpected_failure";
  return { code, issues: [{ path: "document", code }] };
}
