import { truncateMiddle } from "@/core/lib/strings";
import { copy, errorCopy, issueCopy, verdictCopy } from "@/features/recipient-readiness/copy";
import type {
  IssuedAsset,
  LedgerVerdict,
  RecipientReadinessErrorCode,
  ResultKind,
  ValidationIssue
} from "@/features/recipient-readiness/types";

/** Formats an amount string without going through `Number`. */
export function formatAmount(value: string): string {
  const negative = value.startsWith("-");
  const raw = negative ? value.slice(1) : value;
  const [whole, fraction = ""] = raw.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const trimmed = fraction.replace(/0+$/, "");
  const rendered = trimmed ? `${grouped}.${trimmed}` : grouped;
  return negative ? `-${rendered}` : rendered;
}

export function formatAsset(asset: IssuedAsset): string {
  return `${asset.code} · ${truncateMiddle(asset.issuer, 4)}`;
}

export function formatAccount(accountId: string): string {
  return truncateMiddle(accountId, 4);
}

export function formatVerdict(verdict: LedgerVerdict): string {
  return verdictCopy[verdict];
}

export function formatKind(kind: ResultKind): string {
  if (kind === "empty") return copy.kindEmpty;
  if (kind === "incomplete_evidence") return copy.kindIncomplete;
  return copy.kindComplete;
}

export function formatIssue(issue: ValidationIssue): string {
  const advice = issueCopy[issue.code];
  const parts = [advice];
  if (issue.row !== undefined) parts.push(copy.issueRow(issue.row));
  if (issue.snapshotIndex !== undefined) parts.push(copy.issueSnapshot(issue.snapshotIndex));
  if (issue.trustlineIndex !== undefined) parts.push(copy.issueTrustline(issue.trustlineIndex));
  parts.push(copy.issueField(issue.field));
  return parts.join(" ");
}

export function describeError(
  code: RecipientReadinessErrorCode,
  issues: readonly ValidationIssue[] | undefined
): string {
  const base = errorCopy[code].description;
  if (!issues?.length) return base;
  return `${base} ${issues.map(formatIssue).join(" ")}`;
}

export function sourceLabel(kind: "text" | "file", name?: string): string {
  if (kind === "file" && name) return copy.sourceFile(name);
  return copy.sourcePasted;
}
