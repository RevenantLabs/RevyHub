import type { MetadataHistoryErrorCode, ValidationIssue } from "@/features/metadata-history/types";

export function issue(
  code: MetadataHistoryErrorCode,
  path: string,
  extras: { line?: number; field?: string } = {}
): ValidationIssue {
  return { code, path, ...extras };
}

/** Human-stable path such as `exports[1].toml` plus optional line and field. */
export function formatIssueRef(item: ValidationIssue): string {
  const parts = [item.path];
  if (item.line !== undefined) parts.push(`line ${item.line}`);
  if (item.field) parts.push(`field ${item.field}`);
  return parts.join(" · ");
}
