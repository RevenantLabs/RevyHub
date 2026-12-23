import { describe, expect, it } from "vitest";
import {
  computeDelayStatistics,
  nearestRankPercentile
} from "@/features/settlement-delay/lib/delay-statistics";
import { joinConfirmations } from "@/features/settlement-delay/lib/confirmation-join";
import {
  annotatedSampleExpected,
  annotatedSampleJson
} from "@/features/settlement-delay/fixtures/annotated-sample.fixture";
import {
  clockSkewDocument,
  documentJson,
  missingJson,
  parseOrThrow,
  retryJson,
  singleJson
} from "@/features/settlement-delay/fixtures/settlementDelay.fixture";

function statsFor(json: string) {
  return computeDelayStatistics(joinConfirmations(parseOrThrow(json)));
}

describe("nearestRankPercentile", () => {
  it("returns the only value for a single-sample series", () => {
    expect(nearestRankPercentile(["500"], 50)).toBe("500");
    expect(nearestRankPercentile(["500"], 99)).toBe("500");
  });

  it("uses ceil(p/100 * n) on a three-value sample", () => {
    const sorted = ["1000", "3000", "5000"];
    expect(nearestRankPercentile(sorted, 50)).toBe("3000");
    expect(nearestRankPercentile(sorted, 90)).toBe("5000");
  });
});

describe("computeDelayStatistics", () => {
  it("reports first-attempt and last-attempt delays for a retry", () => {
    const stats = statsFor(retryJson);

    expect(stats.confirmedCount).toBe(1);
    expect(stats.firstAttempt.sampleSize).toBe(1);
    expect(stats.lastAttempt.sampleSize).toBe(1);
    expect(stats.firstAttempt.percentiles?.p50).toBe("3000");
    expect(stats.lastAttempt.percentiles?.p50).toBe("1500");
  });

  it("leaves a missing confirmation out of the sample", () => {
    const stats = statsFor(missingJson);

    expect(stats.confirmedCount).toBe(0);
    expect(stats.firstAttempt.sampleSize).toBe(0);
    expect(stats.firstAttempt.percentiles).toBeNull();
  });

  it("keeps a negative clock-skew duration out of percentiles", () => {
    const stats = statsFor(documentJson(clockSkewDocument));

    expect(stats.confirmedCount).toBe(1);
    expect(stats.invalidDurationCount).toBe(1);
    expect(stats.firstAttempt.sampleSize).toBe(0);
    expect(stats.lastAttempt.sampleSize).toBe(0);
    expect(stats.firstAttempt.percentiles).toBeNull();
  });

  it("publishes every percentile from a single valid sample", () => {
    const stats = statsFor(singleJson);

    expect(stats.firstAttempt.sampleSize).toBe(1);
    expect(stats.lastAttempt.sampleSize).toBe(1);
    expect(stats.firstAttempt.percentiles).toEqual({
      p50: "500",
      p90: "500",
      p95: "500",
      p99: "500"
    });
    expect(stats.lastAttempt.percentiles?.p50).toBe("500");
  });

  it("matches the annotated sample expected percentiles", () => {
    const stats = statsFor(annotatedSampleJson);

    expect(stats.firstAttempt.sampleSize).toBe(annotatedSampleExpected.firstAttempt.sampleSize);
    expect(stats.lastAttempt.sampleSize).toBe(annotatedSampleExpected.lastAttempt.sampleSize);
    expect(stats.firstAttempt.percentiles).toEqual({
      p50: annotatedSampleExpected.firstAttempt.p50,
      p90: annotatedSampleExpected.firstAttempt.p90,
      p95: annotatedSampleExpected.firstAttempt.p95,
      p99: annotatedSampleExpected.firstAttempt.p99
    });
    expect(stats.lastAttempt.percentiles).toEqual({
      p50: annotatedSampleExpected.lastAttempt.p50,
      p90: annotatedSampleExpected.lastAttempt.p90,
      p95: annotatedSampleExpected.lastAttempt.p95,
      p99: annotatedSampleExpected.lastAttempt.p99
    });
    expect(stats.invalidDurationCount).toBe(annotatedSampleExpected.invalidDurationCount);
  });
});
