import { err, ok, type Result } from "@/core/result/result";
import { compareCanonical } from "@/features/pool-price-bounds/lib/asset-order";
import { computePoolId } from "@/features/pool-price-bounds/lib/pool-identity";
import { compareRationals } from "@/features/pool-price-bounds/lib/rational";
import type {
  NormalizedBounds,
  PoolPriceBoundsErrorCode,
  ReviewFailure,
  ReviewInput,
  ValidationIssue
} from "@/features/pool-price-bounds/types";

function fail(
  code: PoolPriceBoundsErrorCode,
  issues: ValidationIssue[]
): Result<NormalizedBounds, PoolPriceBoundsErrorCode, ReviewFailure> {
  return err(code, { code, issues });
}

/**
 * Validate pool identity, reserve ordering and positive rational price bounds
 * with exact arithmetic. Does not inspect the observed reserve ratio.
 */
export function validateDepositBounds(
  input: ReviewInput
): Result<NormalizedBounds, PoolPriceBoundsErrorCode, ReviewFailure> {
  const issues: ValidationIssue[] = [];
  const { deposit, pool } = input;

  if (deposit.liquidityPoolId !== pool.id) {
    issues.push({ path: "deposit.liquidityPoolId", code: "pool_identity_mismatch" });
    issues.push({ path: "pool.id", code: "pool_identity_mismatch" });
  }

  const [reserveA, reserveB] = pool.reserves;
  const order = compareCanonical(reserveA.asset, reserveB.asset);
  if (order === 0) {
    issues.push({ path: "pool.reserves[0].asset", code: "identical_assets" });
    issues.push({ path: "pool.reserves[1].asset", code: "identical_assets" });
  } else if (order > 0) {
    issues.push({ path: "pool.reserves", code: "reserve_order_invalid" });
  }

  if (deposit.minPrice.n <= 0n || deposit.minPrice.d <= 0n) {
    issues.push({ path: "deposit.minPrice", code: "invalid_price" });
  }
  if (deposit.maxPrice.n <= 0n || deposit.maxPrice.d <= 0n) {
    issues.push({ path: "deposit.maxPrice", code: "invalid_price" });
  }

  if (
    deposit.minPrice.n > 0n &&
    deposit.minPrice.d > 0n &&
    deposit.maxPrice.n > 0n &&
    deposit.maxPrice.d > 0n &&
    compareRationals(deposit.minPrice, deposit.maxPrice) > 0
  ) {
    issues.push({ path: "deposit.minPrice", code: "reversed_bounds" });
    issues.push({ path: "deposit.maxPrice", code: "reversed_bounds" });
  }

  const emptyA = reserveA.stroops === 0n;
  const emptyB = reserveB.stroops === 0n;
  if (emptyA !== emptyB) {
    issues.push({ path: "pool.reserves", code: "inconsistent_pool_state" });
  }

  if (pool.totalSharesStroops !== null) {
    const sharesEmpty = pool.totalSharesStroops === 0n;
    if (sharesEmpty !== (emptyA && emptyB)) {
      issues.push({ path: "pool.totalShares", code: "inconsistent_pool_state" });
    }
  }

  let computedPoolId: string | null = null;
  let identityCheck: NormalizedBounds["identityCheck"] = "id_match";
  if (pool.feeBp !== null && order < 0) {
    computedPoolId = computePoolId(reserveA.asset, reserveB.asset, pool.feeBp);
    if (computedPoolId !== pool.id) {
      issues.push({ path: "pool.id", code: "pool_identity_mismatch" });
      issues.push({ path: "pool.feeBp", code: "pool_identity_mismatch" });
    } else {
      identityCheck = "id_and_hash_match";
    }
  }

  if (issues.length > 0) {
    return fail(issues[0].code, issues);
  }

  return ok({
    network: input.network,
    depositPoolId: deposit.liquidityPoolId,
    snapshotPoolId: pool.id,
    computedPoolId,
    identityCheck,
    feeBp: pool.feeBp,
    assetA: reserveA.asset,
    assetB: reserveB.asset,
    reserves: pool.reserves,
    maxAmountA: deposit.maxAmountA,
    maxAmountB: deposit.maxAmountB,
    minPrice: deposit.minPrice,
    maxPrice: deposit.maxPrice,
    emptyPool: emptyA && emptyB,
    sourcePaths: {
      deposit: "deposit",
      pool: "pool",
      reserveA: "pool.reserves[0]",
      reserveB: "pool.reserves[1]",
      minPrice: "deposit.minPrice",
      maxPrice: "deposit.maxPrice"
    }
  });
}
