import { describe, expect, it } from "vitest";
import { parsePayoutDuplicatesInput } from "@/features/payout-duplicates/schema";
import { runPayoutDuplicates } from "@/features/payout-duplicates/lib/payoutDuplicates";
import { annotatedSampleJson, expectedSample } from "@/features/payout-duplicates/fixtures/payoutDuplicates.fixture";
import { reversedAmountJson } from "@/features/payout-duplicates/fixtures/adverse.fixture";

describe("runPayoutDuplicates", () => {
  it("reviews the annotated sample", () => {
    const parsed = parsePayoutDuplicatesInput(annotatedSampleJson);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const result = runPayoutDuplicates(parsed.value);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.overlap.exactMatches).toHaveLength(expectedSample.exactMatches);
    expect(result.value.overlap.retainedRowCount).toBe(expectedSample.retainedRows);
  });

  it("returns a field path for an invalid amount", () => {
    const parsed = parsePayoutDuplicatesInput(reversedAmountJson);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const result = runPayoutDuplicates(parsed.value);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("invalid_amount");
    expect(result.detail?.issues[0]?.path).toBe("earlier.rows[0].amount");
  });
});
