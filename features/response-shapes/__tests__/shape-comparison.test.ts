import { describe, expect, it } from "vitest";
import { buildResponseShapesReport } from "@/features/response-shapes/lib/responseShapes";
import {
  ACCOUNTS_ENDPOINT,
  FEE_STATS_ENDPOINT,
  annotatedExpectedFindings,
  annotatedSampleText,
  identicalBundleText
} from "@/features/response-shapes/fixtures/responseShapes.fixture";
import {
  emptyArrayBundle,
  mixedElementTypes,
  nullVersusMissing
} from "@/features/response-shapes/fixtures/boundary.fixture";

function reportOf(text: string) {
  const result = buildResponseShapesReport({ bundle: text });
  if (!result.ok) throw new Error(`fixture failed: ${result.code}`);
  return result.value;
}

describe("compareResponseShapes", () => {
  it("matches the annotated sample expected findings", () => {
    const report = reportOf(annotatedSampleText);
    for (const expected of annotatedExpectedFindings) {
      expect(report.findings).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            kind: expected.kind,
            endpoint: expected.endpoint,
            path: expected.path,
            classification: "review"
          })
        ])
      );
    }
  });

  it("never labels a sampled difference as a guaranteed breaking change", () => {
    const report = reportOf(annotatedSampleText);
    expect(report.findings.length).toBeGreaterThan(0);
    expect(report.findings.every((finding) => finding.classification === "review")).toBe(true);
    expect(JSON.stringify(report)).not.toMatch(/breaking/i);
  });

  it("points findings at source sample ids", () => {
    const report = reportOf(annotatedSampleText);
    const paging = report.findings.find(
      (finding) => finding.path === "paging_token" && finding.endpoint === ACCOUNTS_ENDPOINT
    );
    expect(paging?.baselineSamples).toEqual(
      expect.arrayContaining(["baseline-account-full", "baseline-account-empty-balances"])
    );
    expect(paging?.candidateSamples).toEqual([]);
  });

  it("reports fee_stats as incomplete evidence rather than a field absence list", () => {
    const report = reportOf(annotatedSampleText);
    expect(report.evidenceComplete).toBe(false);
    expect(report.incomplete).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          endpoint: FEE_STATS_ENDPOINT,
          reason: "endpoint_only_on_one_side",
          side: "baseline"
        })
      ])
    );
    expect(report.findings.some((finding) => finding.endpoint === FEE_STATS_ENDPOINT)).toBe(false);
  });

  it("returns an empty result when both sides share the same complete shape", () => {
    const report = reportOf(identicalBundleText);
    expect(report.findings).toEqual([]);
    expect(report.emptyResult).toBe(true);
    expect(report.evidenceComplete).toBe(true);
  });

  it("treats a newly observed null as newly observed, not as nullable", () => {
    const report = reportOf(nullVersusMissing);
    expect(report.findings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ kind: "newly_observed", path: "memo" })
      ])
    );
    expect(report.findings.some((finding) => finding.kind === "nullable" && finding.path === "memo")).toBe(
      false
    );
  });

  it("does not treat empty-array element fields as confirmed absences without review context", () => {
    const report = reportOf(emptyArrayBundle);
    expect(report.incomplete.some((item) => item.reason === "empty_array")).toBe(true);
    expect(report.findings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ kind: "newly_observed", path: "records[].id" })
      ])
    );
  });

  it("flags mixed element types as incomplete evidence", () => {
    const report = reportOf(mixedElementTypes);
    expect(report.incomplete.some((item) => item.reason === "mixed_element_types")).toBe(true);
  });
});
