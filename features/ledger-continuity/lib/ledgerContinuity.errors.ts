import type { ContinuityErrorCode, ValidationIssue } from "@/features/ledger-continuity/types";
import { copy, errorCopy } from "@/features/ledger-continuity/copy";

export function describeValidationError(code: ContinuityErrorCode, detail?: ValidationIssue): string {
  const location = detail?.row ? `${copy.rowLabel} ${detail.row}${detail.field ? `, ${detail.field}` : ""}: ` : detail?.field ? `${detail.field}: ` : "";
  return location + errorCopy[code];
}
