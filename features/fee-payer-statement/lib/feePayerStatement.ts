import { err, ok, type Result } from "@/core/result/result";
import { groupDailyFees, sumGroupStroops } from "@/features/fee-payer-statement/lib/daily-fees";
import { resolvePayers } from "@/features/fee-payer-statement/lib/payer-resolution";
import type {
  FeePayerStatementErrorCode,
  FeePayerStatementReport,
  ParsedStatementInput,
  ValidationIssue
} from "@/features/fee-payer-statement/types";

/**
 * Builds a fee-payer statement from already-bounded records.
 *
 * Invalid rows fail the batch so a sponsor never receives a silently short
 * total. Missing charged fees stay in the report as incomplete evidence and
 * are not treated as zero.
 */
export function runFeePayerStatement(
  input: ParsedStatementInput
): Result<FeePayerStatementReport, FeePayerStatementErrorCode, ValidationIssue[]> {
  if (input.records.length === 0) {
    return ok({
      kind: "empty",
      resolution: { resolved: [], incomplete: [], exclusions: [], normalized: [] },
      days: [],
      chargedCount: 0,
      successfulStroops: "0",
      failedStroops: "0"
    });
  }

  const { resolution, issues } = resolvePayers(input.records);
  if (issues.length) return err("invalid_records", issues);

  const days = groupDailyFees(resolution.resolved);
  const kind =
    resolution.incomplete.length > 0
      ? "incomplete"
      : resolution.resolved.length === 0
        ? "empty"
        : "complete";

  return ok({
    kind,
    resolution,
    days,
    chargedCount: resolution.resolved.length,
    successfulStroops: sumGroupStroops(days, "successfulStroops"),
    failedStroops: sumGroupStroops(days, "failedStroops")
  });
}
