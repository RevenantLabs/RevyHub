import { describe, expect, it } from "vitest";
import { MAX_FIELD_CHARS, parseReturnValueInput } from "@/features/return-value-diff/schema";
import { i32Capture, u32Capture, secretSeed } from "@/features/return-value-diff/fixtures/returnValueDiff.fixture";
import {
  captureWithSecret,
  oversizeCapture
} from "@/features/return-value-diff/fixtures/boundary.fixture";

const base = { before: i32Capture, after: u32Capture };

describe("parseReturnValueInput", () => {
  it("requires both captures", () => {
    expect(parseReturnValueInput({ ...base, before: "  " })).toEqual({
      ok: false,
      code: "empty_input",
      detail: { field: "before" }
    });
    expect(parseReturnValueInput({ ...base, after: "" })).toEqual({
      ok: false,
      code: "empty_input",
      detail: { field: "after" }
    });
  });

  it("refuses a secret seed before other checks and never echoes it", () => {
    const bare = parseReturnValueInput({ ...base, before: secretSeed });
    expect(bare).toEqual({ ok: false, code: "secret_key", detail: { field: "before" } });
    expect(JSON.stringify(bare)).not.toContain(secretSeed);

    const embedded = parseReturnValueInput({ ...base, after: captureWithSecret });
    expect(embedded.ok).toBe(false);
    if (embedded.ok) return;
    expect(embedded.code).toBe("secret_key");
    expect(JSON.stringify(embedded)).not.toContain(secretSeed);
  });

  it("bounds length before parsing", () => {
    expect(parseReturnValueInput({ ...base, before: "x".repeat(MAX_FIELD_CHARS) }).ok).toBe(true);
    expect(parseReturnValueInput({ ...base, before: oversizeCapture })).toEqual({
      ok: false,
      code: "too_large",
      detail: { field: "before" }
    });
  });

  it("leaves JSON parsing to the comparison", () => {
    expect(parseReturnValueInput({ ...base, before: "{ not json" }).ok).toBe(true);
  });
});
