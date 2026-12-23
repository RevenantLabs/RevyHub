import { describe, expect, it } from "vitest";
import { analyzeStorageTrends } from "@/features/storage-trends/lib/storageTrends";
import { invalidJsonText, secretEmbeddedJson, secretSeed } from "@/features/storage-trends/fixtures/adverse.fixture";
import { sampleJson } from "@/features/storage-trends/fixtures/storageTrends.fixture";

describe("analyzeStorageTrends", () => {
  it("returns a report for the sample", () => {
    const result = analyzeStorageTrends({ text: sampleJson });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.snapshots).toHaveLength(2);
    expect(result.value.contractId).toMatch(/^C/);
  });

  it("fails invalid JSON with a field reference", () => {
    expect(analyzeStorageTrends({ text: invalidJsonText })).toMatchObject({
      ok: false,
      code: "invalid_json",
      detail: { path: "input" }
    });
  });

  it("refuses an embedded secret and never returns it", () => {
    const result = analyzeStorageTrends({ text: secretEmbeddedJson });
    expect(result).toMatchObject({ ok: false, code: "secret_rejected" });
    expect(JSON.stringify(result)).not.toContain(secretSeed);
  });
});
