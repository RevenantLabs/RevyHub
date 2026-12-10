import { describe, expect, it } from "vitest";
import { canonicalizeStorageKeyBatch } from "@/features/soroban-storage-key-collision-auditor/lib/key-canonicalization";
import { MAX_KEY_ENTRIES } from "@/features/soroban-storage-key-collision-auditor/schema";
import { boundaryBatchJson } from "@/features/soroban-storage-key-collision-auditor/fixtures/boundary.fixture";
import {
  NORMAL_CONTRACT_A,
  normalCollisionBatchJson,
} from "@/features/soroban-storage-key-collision-auditor/fixtures/normal.fixture";

describe("key-canonicalization", () => {
  it("canonicalizes XDR and typed descriptors equivalently while distinguishing durability and contract", () => {
    const out = canonicalizeStorageKeyBatch(normalCollisionBatchJson);
    expect(out.totalSubmitted).toBe(4);
    expect(out.validRecords).toHaveLength(4);
    expect(out.invalidRows).toEqual([]);
    expect(out.validRecords[0]?.canonicalXdrBase64).toBe(
      out.validRecords[1]?.canonicalXdrBase64,
    );
    expect(out.validRecords[0]?.canonicalXdrBase64).not.toBe(
      out.validRecords[2]?.canonicalXdrBase64,
    );
    expect(out.validRecords[0]?.canonicalXdrBase64).not.toBe(
      out.validRecords[3]?.canonicalXdrBase64,
    );
  });

  it("retains invalid rows alongside valid records and preserves symbol vs string distinction", () => {
    const out = canonicalizeStorageKeyBatch(boundaryBatchJson);
    expect(out.validRecords).toHaveLength(4);
    expect(out.invalidRows).toHaveLength(1);
    expect(out.invalidRows[0]?.rowId).toBe("row-bad");

    const sym = out.validRecords.find((r) => r.rowId === "row-sym");
    const str = out.validRecords.find((r) => r.rowId === "row-str");
    expect(sym?.canonicalXdrBase64).not.toBe(str?.canonicalXdrBase64);
  });

  it("rejects batches exceeding 100 entries", () => {
    const entries = Array.from({ length: MAX_KEY_ENTRIES + 1 }, (_, idx) => ({
      id: `r-${idx}`,
      contractId: NORMAL_CONTRACT_A,
      durability: "persistent",
      keyType: "u32",
      key: idx,
    }));
    expect(() => canonicalizeStorageKeyBatch(JSON.stringify(entries))).toThrow();
  });
});
