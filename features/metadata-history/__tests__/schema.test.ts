import { describe, expect, it } from "vitest";
import { parseMetadataHistoryInput } from "@/features/metadata-history/schema";
import { annotatedSampleJson } from "@/features/metadata-history/fixtures/metadataHistory.fixture";
import { MAX_INPUT_CHARS } from "@/features/metadata-history/lib/input-limits";

describe("parseMetadataHistoryInput", () => {
  it("rejects empty input", () => {
    expect(parseMetadataHistoryInput("   ")).toMatchObject({ ok: false, code: "empty_input" });
  });

  it("accepts the annotated sample", () => {
    const result = parseMetadataHistoryInput(annotatedSampleJson);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.code).toBe("USDC");
    expect(result.value.exports).toHaveLength(3);
  });

  it("rejects invalid JSON with a document path", () => {
    const result = parseMetadataHistoryInput("{");
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("invalid_json");
    expect(result.detail?.issues[0]?.path).toBe("$");
  });

  it("rejects an oversized paste before parsing", () => {
    const result = parseMetadataHistoryInput("x".repeat(MAX_INPUT_CHARS + 1));
    expect(result).toMatchObject({ ok: false, code: "input_too_large" });
  });

  it("rejects a missing issuer field", () => {
    const result = parseMetadataHistoryInput(JSON.stringify({ code: "USDC", exports: [] }));
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("missing_issuer");
    expect(result.detail?.issues[0]?.field).toBe("issuer");
  });
});
