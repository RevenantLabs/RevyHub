import { describe, expect, it } from "vitest";
import { MAX_INPUT_LENGTH, parseFeePayerStatementInput } from "@/features/fee-payer-statement/schema";
import {
  emptyJson,
  horizonCollectionJson,
  sampleJson,
  secretSeed
} from "@/features/fee-payer-statement/fixtures/feePayerStatement.fixture";

describe("parseFeePayerStatementInput", () => {
  it("rejects empty input", () => {
    expect(parseFeePayerStatementInput("   ")).toEqual({ ok: false, code: "empty_input" });
  });

  it("bounds length before parsing", () => {
    const raw = "x".repeat(MAX_INPUT_LENGTH + 1);
    expect(parseFeePayerStatementInput(raw)).toEqual({ ok: false, code: "input_too_large" });
  });

  it("accepts the sample and a Horizon collection", () => {
    const sample = parseFeePayerStatementInput(sampleJson);
    expect(sample.ok && sample.value.records).toHaveLength(6);

    const collection = parseFeePayerStatementInput(horizonCollectionJson);
    expect(collection.ok && collection.value.records).toHaveLength(1);
  });

  it("accepts an empty array as a valid empty batch", () => {
    const result = parseFeePayerStatementInput(emptyJson);
    expect(result.ok && result.value.records).toEqual([]);
  });

  it("rejects malformed JSON", () => {
    expect(parseFeePayerStatementInput("{")).toEqual({ ok: false, code: "invalid_json" });
  });

  it("rejects a secret seed without returning it", () => {
    const result = parseFeePayerStatementInput(secretSeed);
    expect(result).toEqual({ ok: false, code: "secret_key" });
    expect(JSON.stringify(result)).not.toContain(secretSeed);
  });
});
