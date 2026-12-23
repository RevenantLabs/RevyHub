import { truncateMiddle } from "@/core/lib/strings";
import { copy, errorCopy, incompleteCopy, recordIssueCopy } from "@/features/fee-payer-statement/copy";
import type {
  Exclusion,
  FeePayerStatementErrorCode,
  IncompleteReason,
  RecordKind,
  ValidationIssue
} from "@/features/fee-payer-statement/types";

/** Groups a stroop integer without converting it to `Number`. */
export function formatStroops(value: string): string {
  const grouped = value.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return copy.stroopsValue(grouped);
}

/**
 * Exact XLM rendering from stroops.
 *
 * Division stays in `BigInt`. Trailing zeros in the fractional part are
 * trimmed so 200 stroops reads as 0.00002 rather than a rounded float.
 */
export function formatXlmFromStroops(stroops: string): string {
  const value = BigInt(stroops);
  const whole = value / 10_000_000n;
  const fraction = (value % 10_000_000n).toString().padStart(7, "0").replace(/0+$/, "");
  const grouped = whole.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return fraction ? `${grouped}.${fraction} XLM` : `${grouped} XLM`;
}

export function formatAccount(value: string | null): string {
  if (!value) return copy.unknownValue;
  return truncateMiddle(value, 4);
}

export function formatHash(value: string | null): string {
  if (!value) return copy.unknownValue;
  return truncateMiddle(value, 6);
}

export function formatKind(kind: RecordKind): string {
  if (kind === "classic") return copy.kindClassic;
  if (kind === "fee_bump_outer") return copy.kindFeeBumpOuter;
  return copy.kindFeeBumpInner;
}

export function formatIssue(issue: ValidationIssue): string {
  const where =
    issue.row === null
      ? copy.fieldReference(issue.field)
      : copy.rowFieldReference(issue.row, issue.field);
  return `${where}: ${recordIssueCopy[issue.code]}`;
}

export function describeError(
  code: FeePayerStatementErrorCode,
  issues?: ValidationIssue[]
): string {
  const base = errorCopy[code].description;
  if (!issues?.length) return base;
  return `${base} ${formatIssue(issues[0])}`;
}

export function formatIncompleteReasons(reasons: readonly IncompleteReason[]): string {
  return reasons.map((reason) => incompleteCopy[reason]).join(" ");
}

export function formatExclusion(exclusion: Exclusion): string {
  return exclusion.reason === "inner_outer_pair"
    ? copy.exclusionInnerOuter(exclusion.row, exclusion.keptRow)
    : copy.exclusionDuplicate(exclusion.row, exclusion.keptRow);
}

export function sourceAnchor(row: number): string {
  return `source-row-${row}`;
}
