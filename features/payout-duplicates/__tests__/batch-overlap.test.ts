import { describe, expect, it } from "vitest";
import { parsePayoutDuplicatesInput } from "@/features/payout-duplicates/schema";
import { fingerprintPayouts } from "@/features/payout-duplicates/lib/payout-fingerprint";
import { reviewBatchOverlap } from "@/features/payout-duplicates/lib/batch-overlap";
import {
  annotatedSampleJson,
  expectedSample,
  identicalRepeatJson,
  sampleAlice,
  sampleBob,
  sampleMuxedOne,
  sampleMuxedTwo
} from "@/features/payout-duplicates/fixtures/payoutDuplicates.fixture";

function overlapFrom(json: string) {
  const parsed = parsePayoutDuplicatesInput(json);
  expect(parsed.ok).toBe(true);
  if (!parsed.ok) throw new Error("expected parsed document");
  const fingerprints = fingerprintPayouts(parsed.value);
  expect(fingerprints.ok).toBe(true);
  if (!fingerprints.ok) throw new Error("expected fingerprints");
  return { fingerprints: fingerprints.value, overlap: reviewBatchOverlap(fingerprints.value) };
}

describe("batch overlap", () => {
  it("matches the annotated sample expected outcome and retains every row", () => {
    const { overlap } = overlapFrom(annotatedSampleJson);
    expect(overlap.exactMatches).toHaveLength(expectedSample.exactMatches);
    expect(overlap.intentionalRepeats).toHaveLength(expectedSample.intentionalRepeats);
    expect(overlap.referenceConflicts).toHaveLength(expectedSample.referenceConflicts);
    expect(overlap.retainedRowCount).toBe(expectedSample.retainedRows);
    expect(overlap.annotatedRows).toHaveLength(expectedSample.retainedRows);
  });

  it("pairs one earlier row with only one of two identical next rows", () => {
    const { overlap } = overlapFrom(identicalRepeatJson);
    expect(overlap.exactMatches).toHaveLength(1);
    expect(overlap.exactMatches[0].earlier.path).toBe("earlier.rows[0]");
    expect(overlap.exactMatches[0].next.path).toBe("next.rows[0]");
    expect(overlap.intentionalRepeats).toHaveLength(1);
    expect(overlap.intentionalRepeats[0].source.path).toBe("next.rows[1]");
    expect(overlap.retainedRowCount).toBe(3);
  });

  it("does not pair differing muxed IDs", () => {
    const json = JSON.stringify({
      network: "testnet",
      earlier: {
        id: "earlier",
        rows: [{ row: 1, destination: sampleMuxedOne, amount: "4", assetCode: "XLM" }]
      },
      next: {
        id: "next",
        rows: [{ row: 1, destination: sampleMuxedTwo, amount: "4", assetCode: "XLM" }]
      }
    });
    const { overlap } = overlapFrom(json);
    expect(overlap.exactMatches).toHaveLength(0);
    expect(overlap.unmatchedEarlier).toHaveLength(1);
    expect(overlap.unmatchedNext).toHaveLength(1);
    expect(overlap.retainedRowCount).toBe(2);
  });

  it("flags a reused reference whose amount changed", () => {
    const json = JSON.stringify({
      network: "testnet",
      earlier: {
        id: "earlier",
        rows: [
          { row: 1, reference: "INV-9", destination: sampleAlice, amount: "8", assetCode: "XLM" }
        ]
      },
      next: {
        id: "next",
        rows: [
          { row: 1, reference: "INV-9", destination: sampleAlice, amount: "9", assetCode: "XLM" }
        ]
      }
    });
    const { overlap } = overlapFrom(json);
    expect(overlap.exactMatches).toHaveLength(0);
    expect(overlap.referenceConflicts).toHaveLength(1);
    expect(overlap.referenceConflicts[0].reference).toBe("INV-9");
    expect(overlap.referenceConflicts[0].changedFields).toContain("amount");
    expect(overlap.retainedRowCount).toBe(2);
  });

  it("never drops a leftover unmatched payout", () => {
    const json = JSON.stringify({
      network: "testnet",
      earlier: {
        id: "earlier",
        rows: [{ row: 1, destination: sampleAlice, amount: "1", assetCode: "XLM" }]
      },
      next: {
        id: "next",
        rows: [{ row: 1, destination: sampleBob, amount: "2", assetCode: "XLM" }]
      }
    });
    const { overlap } = overlapFrom(json);
    expect(overlap.unmatchedEarlier[0].source.rowRef).toBe("1");
    expect(overlap.unmatchedNext[0].source.rowRef).toBe("1");
    expect(overlap.annotatedRows.map((row) => row.fingerprint.source.path)).toEqual([
      "earlier.rows[0]",
      "next.rows[0]"
    ]);
  });
});
