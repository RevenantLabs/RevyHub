import { ok, type Result } from "@/core/result/result";
import { joinConfirmations } from "@/features/settlement-delay/lib/confirmation-join";
import { computeDelayStatistics } from "@/features/settlement-delay/lib/delay-statistics";
import type {
  JoinedPayment,
  ParsedRecords,
  ReportOutcome,
  SettlementDelayErrorCode,
  SettlementDelayReport
} from "@/features/settlement-delay/types";

function classifyOutcome(
  payments: readonly JoinedPayment[],
  incompleteCount: number,
  invalidDurationCount: number
): ReportOutcome {
  if (!payments.length) return "empty";
  if (incompleteCount > 0 || invalidDurationCount > 0) return "incomplete";
  return "complete";
}

function countIncomplete(payments: readonly JoinedPayment[]): number {
  return payments.filter(
    (payment) =>
      payment.status === "missing_confirmation" || payment.status === "orphan_confirmation"
  ).length;
}

/**
 * Joins parsed records and derives the delay report.
 *
 * Expected failures are handled before this point: once records are valid,
 * an empty document and incomplete evidence are report outcomes, not errors.
 */
export function runSettlementDelay(
  records: ParsedRecords
): Result<SettlementDelayReport, SettlementDelayErrorCode> {
  const payments = joinConfirmations(records);
  const statistics = computeDelayStatistics(payments);
  const incompleteCount = countIncomplete(payments);
  const invalidDurationCount = statistics.invalidDurationCount;

  return ok({
    outcome: classifyOutcome(payments, incompleteCount, invalidDurationCount),
    payments,
    statistics,
    incompleteCount,
    invalidDurationCount
  });
}
