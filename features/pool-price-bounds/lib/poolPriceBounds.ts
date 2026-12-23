import { err, ok, type Result } from "@/core/result/result";
import { validateDepositBounds } from "@/features/pool-price-bounds/lib/deposit-bounds";
import { compareReserveRatio } from "@/features/pool-price-bounds/lib/ratio-comparison";
import type {
  PoolPriceBoundsErrorCode,
  ReviewFailure,
  ReviewInput,
  ReviewResult
} from "@/features/pool-price-bounds/types";

/**
 * Review a decoded deposit against a pool snapshot.
 * Never predicts minted shares or whether a later ledger apply would succeed.
 */
export function runPoolPriceBounds(
  input: ReviewInput
): Result<ReviewResult, PoolPriceBoundsErrorCode, ReviewFailure> {
  const bounds = validateDepositBounds(input);
  if (!bounds.ok) return err(bounds.code, bounds.detail);

  if (bounds.value.emptyPool) {
    return ok({
      outcome: "incomplete",
      bounds: bounds.value,
      comparison: null,
      limitation: "empty_pool"
    });
  }

  const comparison = compareReserveRatio(bounds.value);
  if (!comparison) {
    return ok({
      outcome: "incomplete",
      bounds: bounds.value,
      comparison: null,
      limitation: "empty_pool"
    });
  }

  return ok({
    outcome: "compared",
    bounds: bounds.value,
    comparison,
    limitation: null
  });
}

export function emptyReviewResult(): Result<
  ReviewResult,
  PoolPriceBoundsErrorCode,
  ReviewFailure
> {
  return err("empty_result", {
    code: "empty_result",
    issues: [{ path: "pool.reserves", code: "empty_result" }]
  });
}
