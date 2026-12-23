import { describe, expect, it } from "vitest";
import { buildResponseShapesReport } from "@/features/response-shapes/lib/responseShapes";
import { annotatedSampleText } from "@/features/response-shapes/fixtures/responseShapes.fixture";
import { secretSeed } from "@/features/response-shapes/fixtures/boundary.fixture";

describe("buildResponseShapesReport", () => {
  it("returns a report for the annotated sample", () => {
    const result = buildResponseShapesReport({ bundle: annotatedSampleText });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.sampling.baseline.length).toBeGreaterThan(0);
    expect(result.value.findings.length).toBeGreaterThan(0);
  });

  it("returns a secret_key error without echoing the seed", () => {
    const result = buildResponseShapesReport({ bundle: secretSeed });
    expect(result).toEqual({ ok: false, code: "secret_key" });
    expect(JSON.stringify(result)).not.toContain(secretSeed);
  });
});
