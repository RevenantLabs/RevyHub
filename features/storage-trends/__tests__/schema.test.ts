import { describe, expect, it } from "vitest";
import {
  MAX_FILE_BYTES,
  MAX_INPUT_CHARS,
  parseStorageTrendsInput,
  validateExportFile
} from "@/features/storage-trends/schema";
import { secretSeed } from "@/features/storage-trends/fixtures/adverse.fixture";
import { sampleJson } from "@/features/storage-trends/fixtures/storageTrends.fixture";

describe("parseStorageTrendsInput", () => {
  it("rejects empty input", () => {
    expect(parseStorageTrendsInput("   \n")).toEqual({
      ok: false,
      code: "empty_input",
      detail: { path: "input" }
    });
  });

  it("rejects input beyond the bound before any other parse", () => {
    expect(parseStorageTrendsInput("a".repeat(MAX_INPUT_CHARS + 1)).ok).toBe(false);
    expect(parseStorageTrendsInput("a".repeat(MAX_INPUT_CHARS + 1))).toMatchObject({
      code: "input_too_large"
    });
  });

  it("rejects a secret seed on the prefix alone and does not echo it", () => {
    const result = parseStorageTrendsInput(secretSeed);
    expect(result).toMatchObject({ ok: false, code: "secret_rejected" });
    expect(JSON.stringify(result)).not.toContain(secretSeed);
  });

  it("rejects a secret seed embedded in JSON", () => {
    const result = parseStorageTrendsInput(`{"note":"${secretSeed}"}`);
    expect(result).toMatchObject({ ok: false, code: "secret_rejected" });
    expect(JSON.stringify(result)).not.toContain(secretSeed);
  });

  it("accepts the annotated sample", () => {
    const result = parseStorageTrendsInput(`  ${sampleJson}  `);
    expect(result.ok && result.value.text.startsWith("{")).toBe(true);
  });
});

describe("validateExportFile", () => {
  it("rejects a missing or empty file", () => {
    expect(validateExportFile(null)).toMatchObject({ code: "empty_input" });
    expect(validateExportFile(new File([], "empty.json"))).toMatchObject({ code: "empty_input" });
  });

  it("rejects a file over the byte bound before reading", () => {
    const file = new File(["{}"], "big.json");
    Object.defineProperty(file, "size", { value: MAX_FILE_BYTES + 1 });
    expect(validateExportFile(file)).toMatchObject({ code: "input_too_large" });
  });
});
