import { describe, expect, it } from "vitest";
import { validateDepositBounds } from "@/features/pool-price-bounds/lib/deposit-bounds";
import { parsePoolPriceBoundsInput } from "@/features/pool-price-bounds/schema";
import {
  annotatedSampleJson,
  mismatchedIdJson,
  reversedBoundsJson,
  reversedReservesJson
} from "@/features/pool-price-bounds/fixtures/poolPriceBounds.fixture";

function parseReady(json: string) {
  const parsed = parsePoolPriceBoundsInput(json);
  expect(parsed.ok).toBe(true);
  if (!parsed.ok) throw new Error("expected parsed input");
  return parsed.value;
}

describe("validateDepositBounds", () => {
  it("accepts matching identity, protocol reserve order and ordered positive bounds", () => {
    const result = validateDepositBounds(parseReady(annotatedSampleJson));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.identityCheck).toBe("id_and_hash_match");
    expect(result.value.assetA.canonical).toBe("native");
    expect(result.value.minPrice).toEqual({ n: 1n, d: 4n });
    expect(result.value.maxPrice).toEqual({ n: 3n, d: 4n });
  });

  it("rejects a deposit whose pool ID does not match the snapshot", () => {
    const result = validateDepositBounds(parseReady(mismatchedIdJson));
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("pool_identity_mismatch");
    expect(result.detail?.issues.some((issue) => issue.path === "deposit.liquidityPoolId")).toBe(true);
  });

  it("rejects reversed reserve ordering", () => {
    const result = validateDepositBounds(parseReady(reversedReservesJson));
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("reserve_order_invalid");
  });

  it("rejects reversed price bounds using exact cross products", () => {
    const result = validateDepositBounds(parseReady(reversedBoundsJson));
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("reversed_bounds");
  });
});
