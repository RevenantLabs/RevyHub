import { describe, expect, it } from "vitest";
import { parseMetadataHistoryInput } from "@/features/metadata-history/schema";
import { runMetadataHistory } from "@/features/metadata-history/lib/metadataHistory";
import { annotatedSampleJson } from "@/features/metadata-history/fixtures/metadataHistory.fixture";
import { emptyMatchJson } from "@/features/metadata-history/fixtures/adverse.fixture";

describe("runMetadataHistory", () => {
  it("returns field changes for the annotated sample", () => {
    const parsed = parseMetadataHistoryInput(annotatedSampleJson);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const result = runMetadataHistory(parsed.value);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.kind).toBe("changes");
    expect(result.value.snapshots).toHaveLength(3);
    expect(result.value.snapshots[0]?.exclusions[0]?.code).toBe("EURC");
  });

  it("reports incomplete evidence when the asset never matches", () => {
    const parsed = parseMetadataHistoryInput(emptyMatchJson);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const result = runMetadataHistory(parsed.value);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.kind).toBe("incomplete");
    expect(result.value.incompleteReasons).toContain("asset_absent");
  });

  it("rejects an issuer with a bad checksum", () => {
    const parsed = parseMetadataHistoryInput(
      JSON.stringify({
        code: "USDC",
        issuer: "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
        exports: [{ exportedAt: "2026-01-01", toml: "[[CURRENCIES]]\ncode = \"USDC\"" }]
      })
    );
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const result = runMetadataHistory(parsed.value);
    expect(result).toMatchObject({ ok: false, code: "invalid_issuer" });
  });
});
