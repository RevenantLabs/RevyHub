import { describe, expect, it } from "vitest";
import { parseResponseShapesInput } from "@/features/response-shapes/schema";
import { annotatedSampleText } from "@/features/response-shapes/fixtures/responseShapes.fixture";
import {
  duplicateId,
  malformedJson,
  missingBody,
  missingCandidate,
  oversizedBundle,
  secretSeed,
  tooDeepBundle,
  tooManySamples
} from "@/features/response-shapes/fixtures/boundary.fixture";

describe("parseResponseShapesInput", () => {
  it("accepts the annotated sample", () => {
    const result = parseResponseShapesInput({ bundle: annotatedSampleText });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.baseline).toHaveLength(4);
    expect(result.value.candidate).toHaveLength(3);
    expect(result.value.network).toBe("Test SDF Network ; September 2015");
  });

  it("rejects empty input", () => {
    expect(parseResponseShapesInput({ bundle: "   " })).toEqual({
      ok: false,
      code: "empty_input",
      detail: { field: "bundle" }
    });
  });

  it("rejects a secret key before any other check and never returns it", () => {
    const onlySeed = parseResponseShapesInput({ bundle: secretSeed });
    expect(onlySeed).toEqual({ ok: false, code: "secret_key" });
    expect(JSON.stringify(onlySeed)).not.toContain(secretSeed);

    const oversizedSecret = parseResponseShapesInput({
      bundle: `${secretSeed}${"x".repeat(300_000)}`
    });
    expect(oversizedSecret).toEqual({ ok: false, code: "secret_key" });
  });

  it("bounds processing before parsing", () => {
    expect(parseResponseShapesInput({ bundle: oversizedBundle() })).toMatchObject({
      ok: false,
      code: "input_too_large"
    });
  });

  it("reports malformed JSON with a line reference", () => {
    const result = parseResponseShapesInput({ bundle: malformedJson });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("malformed_json");
    expect(result.detail?.field).toMatch(/^line /);
  });

  it("requires both sides", () => {
    expect(parseResponseShapesInput({ bundle: missingCandidate })).toMatchObject({
      ok: false,
      code: "invalid_shape",
      detail: { field: "candidate", side: "candidate" }
    });
  });

  it("names the row and field of an incomplete sample", () => {
    expect(parseResponseShapesInput({ bundle: missingBody })).toEqual({
      ok: false,
      code: "invalid_sample",
      detail: { field: "body", row: 1, side: "baseline" }
    });
  });

  it("rejects duplicate sample ids on one side", () => {
    expect(parseResponseShapesInput({ bundle: duplicateId })).toMatchObject({
      ok: false,
      code: "duplicate_id",
      detail: { row: 2, side: "baseline" }
    });
  });

  it("rejects too many samples, deep bodies", () => {
    expect(parseResponseShapesInput({ bundle: tooManySamples() })).toMatchObject({
      ok: false,
      code: "too_many_samples"
    });
    expect(parseResponseShapesInput({ bundle: tooDeepBundle() })).toMatchObject({
      ok: false,
      code: "too_deep"
    });
  });
});
