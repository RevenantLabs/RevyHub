import { describe, expect, it } from "vitest";
import { groupDailyFees } from "@/features/fee-payer-statement/lib/daily-fees";
import { runFeePayerStatement } from "@/features/fee-payer-statement/lib/feePayerStatement";
import { resolvePayers } from "@/features/fee-payer-statement/lib/payer-resolution";
import { sampleExpected } from "@/features/fee-payer-statement/fixtures/sample-expected.fixture";
import {
  failedClassicRecord,
  largeFeeRecord,
  missingFeeChargedRecord,
  offsetDayRecord,
  sampleRecords
} from "@/features/fee-payer-statement/fixtures/feePayerStatement.fixture";

describe("groupDailyFees", () => {
  it("matches the annotated sample totals exactly", () => {
    const report = runFeePayerStatement({ records: sampleRecords });
    expect(report.ok).toBe(true);
    if (!report.ok) return;

    expect(report.value.kind).toBe("complete");
    expect(report.value.chargedCount).toBe(sampleExpected.chargedCount);
    expect(report.value.successfulStroops).toBe(sampleExpected.successfulStroops);
    expect(report.value.failedStroops).toBe(sampleExpected.failedStroops);
    expect(report.value.resolution.exclusions).toHaveLength(sampleExpected.exclusionCount);

    expect(report.value.days).toHaveLength(sampleExpected.days.length);
    sampleExpected.days.forEach((expected, index) => {
      const group = report.value.days[index];
      expect(group.utcDay).toBe(expected.utcDay);
      expect(group.payer).toBe(expected.payer);
      expect(group.successfulStroops).toBe(expected.successfulStroops);
      expect(group.failedStroops).toBe(expected.failedStroops);
      expect(group.items.map((item) => item.hash)).toEqual([...expected.hashes]);
    });
  });

  it("shows failed included transactions separately from successful spend", () => {
    const { resolution } = resolvePayers([failedClassicRecord]);
    const groups = groupDailyFees(resolution.resolved);
    expect(groups).toHaveLength(1);
    expect(groups[0].successfulStroops).toBe("0");
    expect(groups[0].failedStroops).toBe("150");
    expect(groups[0].failedCount).toBe(1);
  });

  it("treats an absent fee_charged as incomplete evidence rather than zero", () => {
    const report = runFeePayerStatement({ records: [missingFeeChargedRecord] });
    expect(report.ok).toBe(true);
    if (!report.ok) return;

    expect(report.value.kind).toBe("incomplete");
    expect(report.value.successfulStroops).toBe("0");
    expect(report.value.days).toHaveLength(0);
    expect(report.value.resolution.incomplete[0].reasons).toContain("missing_fee_charged");
  });

  it("does not double-count a duplicate transaction", () => {
    const report = runFeePayerStatement({
      records: [sampleRecords[0], sampleRecords[4]]
    });
    expect(report.ok).toBe(true);
    if (!report.ok) return;
    expect(report.value.successfulStroops).toBe("200");
    expect(report.value.chargedCount).toBe(1);
  });

  it("keeps stroop amounts past Number.MAX_SAFE_INTEGER exact", () => {
    const report = runFeePayerStatement({ records: [largeFeeRecord] });
    expect(report.ok).toBe(true);
    if (!report.ok) return;
    expect(report.value.successfulStroops).toBe("9007199254740993");
  });

  it("assigns the UTC day from an offset timestamp", () => {
    const report = runFeePayerStatement({ records: [offsetDayRecord] });
    expect(report.ok).toBe(true);
    if (!report.ok) return;
    expect(report.value.days[0].utcDay).toBe("2026-04-01");
  });
});
