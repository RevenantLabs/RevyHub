import { describe, expect, it } from "vitest";
import { validateDepositBounds } from "@/features/pool-price-bounds/lib/deposit-bounds";
import { compareReserveRatio } from "@/features/pool-price-bounds/lib/ratio-comparison";
import { runPoolPriceBounds } from "@/features/pool-price-bounds/lib/poolPriceBounds";
import { parsePoolPriceBoundsInput } from "@/features/pool-price-bounds/schema";
import {
  annotatedSampleJson,
  emptyPoolJson,
  equalityMaxDocument,
  equalityMinDocument,
  expectedSample,
  largeCrossProductDocument
} from "@/features/pool-price-bounds/fixtures/poolPriceBounds.fixture";

function review(json: string) {
  const parsed = parsePoolPriceBoundsInput(json);
  expect(parsed.ok).toBe(true);
  if (!parsed.ok) throw new Error("expected parsed input");
  return parsed.value;
}

describe("compareReserveRatio", () => {
  it("reports the annotated sample as inside the range with exact distances", () => {
    const bounds = validateDepositBounds(review(annotatedSampleJson));
    expect(bounds.ok).toBe(true);
    if (!bounds.ok) return;
    const comparison = compareReserveRatio(bounds.value);
    expect(comparison).not.toBeNull();
    if (!comparison) return;
    expect(`${comparison.observed.n}/${comparison.observed.d}`).toBe(expectedSample.observed);
    expect(comparison.withinRange).toBe(true);
    expect(`${comparison.distanceToMin.absolute.n}/${comparison.distanceToMin.absolute.d}`).toBe(
      expectedSample.distanceToMin
    );
    expect(`${comparison.distanceToMax.absolute.n}/${comparison.distanceToMax.absolute.d}`).toBe(
      expectedSample.distanceToMaxAbsolute
    );
    expect(comparison.distanceToMin.relation).toBe("above");
    expect(comparison.distanceToMax.relation).toBe("below");
  });

  it("treats equality at the minimum bound as inside the range", () => {
    const result = runPoolPriceBounds(review(JSON.stringify(equalityMinDocument)));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.comparison?.withinRange).toBe(true);
    expect(result.value.comparison?.distanceToMin.relation).toBe("equal");
    expect(result.value.comparison?.distanceToMin.signed.n).toBe(0n);
  });

  it("treats equality at the maximum bound as inside the range", () => {
    const result = runPoolPriceBounds(review(JSON.stringify(equalityMaxDocument)));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.comparison?.withinRange).toBe(true);
    expect(result.value.comparison?.distanceToMax.relation).toBe("equal");
    expect(result.value.comparison?.distanceToMax.signed.n).toBe(0n);
  });

  it("compares large reserve and price cross products with BigInt arithmetic", () => {
    const result = runPoolPriceBounds(review(JSON.stringify(largeCrossProductDocument)));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.comparison?.observed.n).toBe(9_223_372_036_854_775_807n);
    expect(result.value.comparison?.observed.d).toBe(1n);
    expect(result.value.comparison?.withinRange).toBe(false);
    expect(result.value.comparison?.distanceToMax.relation).toBe("above");
  });

  it("does not invent a ratio for an empty pool", () => {
    const result = runPoolPriceBounds(review(emptyPoolJson));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.outcome).toBe("incomplete");
    expect(result.value.comparison).toBeNull();
    expect(result.value.limitation).toBe("empty_pool");
  });
});
