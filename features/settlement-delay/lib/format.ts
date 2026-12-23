import { truncateMiddle } from "@/core/lib/strings";
import {
  copy,
  errorCopy,
  recordIssueCopy
} from "@/features/settlement-delay/copy";
import type {
  Exclusion,
  JoinStatus,
  SettlementDelayErrorCode,
  SettlementDelaySource,
  ValidationIssue
} from "@/features/settlement-delay/types";

/** Formats a millisecond delay without going through `Number`. */
export function formatDelayMs(value: string | null, valid: boolean): string {
  if (value === null) return copy.delayUnavailable;
  if (!valid) return `${value} ms · ${copy.delayExcluded}`;
  return `${value} ms`;
}

export function formatHash(hash: string): string {
  return truncateMiddle(hash, 6);
}

export function formatSource(source: SettlementDelaySource): string {
  if (source.kind === "file") return copy.sourceFile(source.name);
  if (source.kind === "sample") return copy.sourceSample;
  return copy.sourcePasted;
}

export function formatJoinStatus(status: JoinStatus): string {
  if (status === "missing_confirmation") return copy.statusMissing;
  if (status === "orphan_confirmation") return copy.statusOrphan;
  return copy.statusConfirmed;
}

export function formatExclusion(exclusion: Exclusion): string {
  if (exclusion.reason === "duplicate_confirmation") {
    return copy.exclusionDuplicate(exclusion.index);
  }
  if (exclusion.reason === "negative_first_delay") return copy.exclusionNegativeFirst;
  return copy.exclusionNegativeLast;
}

export function formatExclusions(exclusions: readonly Exclusion[]): string {
  if (!exclusions.length) return copy.noExclusions;
  return exclusions.map(formatExclusion).join(" ");
}

export function formatIssue(issue: ValidationIssue): string {
  return copy.issueLine(issue.collection, issue.index, issue.field, recordIssueCopy[issue.code]);
}

/**
 * Adds row and field references when the parser collected them.
 *
 * Secret-key failures never include the pasted value.
 */
export function describeError(code: SettlementDelayErrorCode, detail?: unknown): string {
  const base = errorCopy[code].description;

  if (code === "invalid_shape" || code === "invalid_records") {
    if (!Array.isArray(detail) || !detail.length) return base;
    const lines = (detail as ValidationIssue[]).map(formatIssue);
    return `${base} ${lines.join(" ")}`;
  }

  return base;
}

export function formatRetryTimestamps(stamps: readonly string[]): string {
  if (!stamps.length) return copy.noConfirmation;
  return copy.retryList([...stamps]);
}
