import { describe, expect, it } from "vitest";
import { runSettlementDelay } from "@/features/settlement-delay/lib/settlementDelay";
import {
  annotatedSampleExpected,
  annotatedSampleJson
} from "@/features/settlement-delay/fixtures/annotated-sample.fixture";
import {
  emptyJson,
  missingJson,
  parseOrThrow,
  retryJson,
  singleJson,
  skewJson
} from "@/features/settlement-delay/fixtures/settlementDelay.fixture";

describe("runSettlementDelay", () => {
  it("classifies a complete single sample", () => {
    const result = runSettlementDelay(parseOrThrow(singleJson));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.outcome).toBe("complete");
    expect(result.value.statistics.firstAttempt.percentiles?.p50).toBe("500");
  });

  it("classifies an empty document as an empty result", () => {
    const result = runSettlementDelay(parseOrThrow(emptyJson));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.outcome).toBe("empty");
    expect(result.value.payments).toEqual([]);
  });

  it("classifies a missing confirmation as incomplete evidence", () => {
    const result = runSettlementDelay(parseOrThrow(missingJson));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.outcome).toBe("incomplete");
    expect(result.value.incompleteCount).toBe(1);
  });

  it("classifies clock skew as incomplete evidence", () => {
    const result = runSettlementDelay(parseOrThrow(skewJson));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.outcome).toBe("incomplete");
    expect(result.value.invalidDurationCount).toBe(1);
  });

  it("keeps a retry as one confirmed payment", () => {
    const result = runSettlementDelay(parseOrThrow(retryJson));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.payments).toHaveLength(1);
    expect(result.value.statistics.confirmedCount).toBe(1);
  });

  it("matches the annotated sample outcome", () => {
    const result = runSettlementDelay(parseOrThrow(annotatedSampleJson));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.outcome).toBe(annotatedSampleExpected.outcome);
    expect(result.value.incompleteCount).toBe(annotatedSampleExpected.incompleteCount);
  });
});
