import { describe, expect, it } from "vitest";
import { MAX_DOCUMENT_LENGTH, parsePoolPriceBoundsInput } from "@/features/pool-price-bounds/schema";
import {
  annotatedSampleJson,
  emptyReservesJson,
  secretDocumentJson,
  secretSeed
} from "@/features/pool-price-bounds/fixtures/poolPriceBounds.fixture";

describe("parsePoolPriceBoundsInput", () => {
  it("rejects empty input", () => {
    const result = parsePoolPriceBoundsInput("   ");
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("empty_input");
  });

  it("parses the annotated sample and keeps exact price integers", () => {
    const result = parsePoolPriceBoundsInput(annotatedSampleJson);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.deposit.minPrice).toEqual({ n: 1n, d: 4n });
    expect(result.value.pool.reserves[0].stroops).toBe(1_000_000_000n);
    expect(result.value.network).toBe("testnet");
  });

  it("rejects secret seeds without returning them", () => {
    const result = parsePoolPriceBoundsInput(secretDocumentJson);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("secret_key_rejected");
    expect(JSON.stringify(result)).not.toContain(secretSeed);
  });

  it("bounds processing before parsing oversized documents", () => {
    const result = parsePoolPriceBoundsInput(`{"pad":"${"a".repeat(MAX_DOCUMENT_LENGTH)}"}`);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("input_too_large");
  });

  it("distinguishes an empty reserve list as an empty result", () => {
    const result = parsePoolPriceBoundsInput(emptyReservesJson);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("empty_result");
  });

  it("rejects malformed JSON", () => {
    const result = parsePoolPriceBoundsInput("{");
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("malformed_json");
  });
});
