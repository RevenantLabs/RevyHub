import { describe, expect, it } from "vitest";
import { runPoolPriceBounds } from "@/features/pool-price-bounds/lib/poolPriceBounds";
import { parsePoolPriceBoundsInput } from "@/features/pool-price-bounds/schema";
import { annotatedSampleJson } from "@/features/pool-price-bounds/fixtures/poolPriceBounds.fixture";

describe("runPoolPriceBounds", () => {
  it("returns a compared outcome and never includes minted shares", () => {
    const parsed = parsePoolPriceBoundsInput(annotatedSampleJson);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const result = runPoolPriceBounds(parsed.value);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.outcome).toBe("compared");
    expect(result.value.comparison?.withinRange).toBe(true);
    expect(JSON.stringify(result.value, (_key, value) => (typeof value === "bigint" ? value.toString() : value))).not.toMatch(
      /minted|sharesToMint/i
    );
  });
});
