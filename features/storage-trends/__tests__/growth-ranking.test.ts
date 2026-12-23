import { describe, expect, it } from "vitest";
import { analyzeStorageTrends } from "@/features/storage-trends/lib/storageTrends";
import {
  completeRemovalJson,
  emptyResultJson,
  missingPageJson,
  newlyObservedJson,
  resizedJson
} from "@/features/storage-trends/fixtures/adverse.fixture";
import {
  sampleExpected,
  sampleHits,
  sampleJson
} from "@/features/storage-trends/fixtures/storageTrends.fixture";

function analyze(text: string) {
  const result = analyzeStorageTrends({ text });
  expect(result.ok).toBe(true);
  if (!result.ok) throw new Error(result.code);
  return result.value;
}

describe("growth ranking", () => {
  it("matches the annotated sample: resized counter, new hits, separate rent", () => {
    const report = analyze(sampleJson);
    expect(report.totals[0].observedEncodedBytes).toBe(sampleExpected.firstObservedBytes);
    expect(report.totals[1].observedEncodedBytes).toBe(sampleExpected.secondObservedBytes);
    expect(report.totals[0].rentEstimateStroops).toBe(
      (BigInt(sampleExpected.firstObservedBytes) * 3n).toString()
    );
    expect(report.findings.some((finding) => finding.kind === "resized" && finding.keyLabel === "counter")).toBe(
      true
    );
    expect(
      report.findings.some((finding) => finding.kind === "newly_observed" && finding.keyLabel === "hits")
    ).toBe(true);
    expect(report.contributors[0]?.deltaBytes).not.toBeNull();
    const hits = report.findings.find((finding) => finding.keyLabel === "hits");
    expect(hits?.afterBytes).toBe(sampleHits.encodedBytes);
    expect(report.evidenceComplete).toBe(true);
  });

  it("reports a resized value with an exact byte delta", () => {
    const report = analyze(resizedJson);
    const resized = report.findings.find((finding) => finding.keyLabel === "counter");
    expect(resized?.kind).toBe("resized");
    expect(resized?.deltaBytes).not.toBe("0");
    expect(resized?.beforeBytes).not.toBe(resized?.afterBytes);
  });

  it("reports a newly observed key after a complete snapshot", () => {
    const report = analyze(newlyObservedJson);
    const fresh = report.findings.find((finding) => finding.keyLabel === "fresh");
    expect(fresh?.kind).toBe("newly_observed");
    expect(fresh?.beforeBytes).toBe("0");
  });

  it("treats a missing page as incomplete evidence, not a removal", () => {
    const report = analyze(missingPageJson);
    expect(report.evidenceComplete).toBe(false);
    expect(report.findings.some((finding) => finding.kind === "unknown_absence")).toBe(true);
    expect(report.findings.some((finding) => finding.kind === "removed")).toBe(false);
    expect(report.totals[1].complete).toBe(false);
  });

  it("reports a removal only when the later snapshot is complete", () => {
    const report = analyze(completeRemovalJson);
    expect(report.findings.some((finding) => finding.kind === "removed" && finding.keyLabel === "config")).toBe(
      true
    );
  });

  it("returns an empty result for a valid export with no storage rows", () => {
    const report = analyze(emptyResultJson);
    expect(report.emptyResult).toBe(true);
    expect(report.totals[0].observedEncodedBytes).toBe("0");
  });
});
