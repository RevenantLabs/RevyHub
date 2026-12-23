import {
  absoluteRational,
  reducePositive,
  subtractRationals
} from "@/features/pool-price-bounds/lib/rational";
import type {
  BoundRelation,
  BoundaryDistance,
  NormalizedBounds,
  RatioComparison,
  RationalPrice
} from "@/features/pool-price-bounds/types";

function relationFromDelta(delta: bigint): BoundRelation {
  if (delta < 0n) return "below";
  if (delta > 0n) return "above";
  return "equal";
}

function distance(
  observed: RationalPrice,
  bound: RationalPrice,
  crossProduct: bigint
): BoundaryDistance {
  const signed = subtractRationals(observed, bound);
  return {
    signed,
    absolute: absoluteRational(signed),
    relation: relationFromDelta(crossProduct),
    crossProduct
  };
}

/**
 * Compare the observed reserveA/reserveB ratio with the submitted bounds.
 * stellar-core treats price as amountA/amountB and accepts equality at both ends.
 * Empty pools have no observed ratio and must not be filled in from deposit amounts.
 */
export function compareReserveRatio(bounds: NormalizedBounds): RatioComparison | null {
  const reserveA = bounds.reserves[0].stroops;
  const reserveB = bounds.reserves[1].stroops;
  if (reserveA === 0n || reserveB === 0n) return null;

  const observed = reducePositive(reserveA, reserveB);
  if (!observed) return null;

  // amountA * bound.d ? amountB * bound.n  <=>  amountA/amountB ? bound.n/bound.d
  const minCross = reserveA * bounds.minPrice.d - reserveB * bounds.minPrice.n;
  const maxCross = reserveA * bounds.maxPrice.d - reserveB * bounds.maxPrice.n;
  const withinRange = minCross >= 0n && maxCross <= 0n;

  return {
    observed,
    reserveAStroops: reserveA,
    reserveBStroops: reserveB,
    withinRange,
    distanceToMin: distance(observed, bounds.minPrice, minCross),
    distanceToMax: distance(observed, bounds.maxPrice, maxCross)
  };
}
