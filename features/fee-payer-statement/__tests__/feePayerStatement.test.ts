import { describe, expect, it } from "vitest";
import { runFeePayerStatement } from "@/features/fee-payer-statement/lib/feePayerStatement";
import { sampleRecords } from "@/features/fee-payer-statement/fixtures/feePayerStatement.fixture";

describe("runFeePayerStatement", () => {
  it("returns an empty result for an empty batch", () => {
    const result = runFeePayerStatement({ records: [] });
    expect(result.ok && result.value.kind).toBe("empty");
  });

  it("builds a complete statement from the sample", () => {
    const result = runFeePayerStatement({ records: sampleRecords });
    expect(result.ok && result.value.kind).toBe("complete");
    expect(result.ok && result.value.chargedCount).toBe(4);
  });

  it("fails the batch when a record is invalid", () => {
    const result = runFeePayerStatement({
      records: [{ hash: "nope", source_account: "G", fee_charged: "1" }]
    });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("invalid_records");
    expect(result.detail?.[0].row).toBe(1);
  });
});
