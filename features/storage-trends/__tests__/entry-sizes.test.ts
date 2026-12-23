import { describe, expect, it } from "vitest";
import { parseExportDocument } from "@/features/storage-trends/lib/document-parse";
import { measureSnapshots } from "@/features/storage-trends/lib/entry-sizes";
import {
  identityMismatchJson,
  lastModifiedAheadJson,
  lengthMismatchJson,
  missingPageJson,
  ttlExclusionJson
} from "@/features/storage-trends/fixtures/adverse.fixture";
import {
  sampleConfig,
  sampleCounterSmall,
  sampleJson
} from "@/features/storage-trends/fixtures/storageTrends.fixture";

function measure(text: string) {
  const document = parseExportDocument(text);
  expect(document.ok).toBe(true);
  if (!document.ok) throw new Error("document");
  return measureSnapshots(document.value);
}

describe("measureSnapshots", () => {
  it("validates encoded lengths and groups by contract, durability and canonical key", () => {
    const result = measure(sampleJson);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const first = result.value.snapshots[0];
    expect(first.entryCount).toBe(2);
    expect(first.groups).toHaveLength(1);
    expect(first.groups[0].durability).toBe("persistent");
    expect(first.groups[0].entries.map((entry) => entry.keyLabel).sort()).toEqual(["config", "counter"]);
    expect(first.observedEncodedBytes).toBe(
      (BigInt(sampleCounterSmall.encodedBytes) + BigInt(sampleConfig.encodedBytes)).toString()
    );
  });

  it("rejects a declared encoded length that does not match the entry", () => {
    const result = measure(lengthMismatchJson);
    expect(result).toMatchObject({
      ok: false,
      code: "invalid_encoded_length",
      detail: { path: "snapshots[0].pages[0].entries[0].encodedBytes" }
    });
  });

  it("rejects a key and entry whose contract identity disagrees", () => {
    const result = measure(identityMismatchJson);
    expect(result).toMatchObject({ ok: false, code: "ledger_identity_mismatch" });
  });

  it("rejects an entry modified after its snapshot ledger", () => {
    const result = measure(lastModifiedAheadJson);
    expect(result).toMatchObject({
      ok: false,
      code: "ledger_identity_mismatch",
      detail: { path: "snapshots[0].pages[0].entries[0].lastModifiedLedgerSeq" }
    });
  });

  it("excludes TTL rows instead of counting them as storage", () => {
    const result = measure(ttlExclusionJson);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.snapshots[0].entryCount).toBe(1);
    expect(result.value.exclusions[0]?.reason).toBe("ttl");
  });

  it("records a missing page on a partial snapshot", () => {
    const result = measure(missingPageJson);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.snapshots[1].complete).toBe(false);
    expect(result.value.snapshots[1].missingPageIndexes).toEqual([1]);
  });
});
