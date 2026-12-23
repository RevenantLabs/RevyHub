import { formatIssueRef } from "@/features/metadata-history/lib/validation-refs";
import type {
  FieldPresence,
  FieldValue,
  IncompleteReason,
  RevisionKind,
  TrackedField,
  ValidationIssue
} from "@/features/metadata-history/types";

const FIELD_LABELS: Record<TrackedField, string> = {
  name: "Display name",
  desc: "Description",
  image: "Icon",
  status: "Status"
};

const PRESENCE_LABELS: Record<FieldPresence, string> = {
  missing: "missing",
  empty: "empty string",
  present: "present"
};

const REVISION_LABELS: Record<RevisionKind, string> = {
  unchanged: "Unchanged",
  added: "Added",
  removed: "Removed",
  emptied: "Emptied",
  filled: "Filled",
  updated: "Updated",
  restored: "Restored",
  incomparable: "Cannot compare"
};

const INCOMPLETE_LABELS: Record<IncompleteReason, string> = {
  single_export: "Only one dated export is present, so field history cannot be compared.",
  asset_absent: "At least one export has no unique currency row for this code and issuer.",
  ambiguous_duplicate: "At least one export declares this code and issuer more than once.",
  missing_identity_fields: "At least one currency row is missing a code or issuer."
};

export function formatFieldLabel(field: TrackedField): string {
  return FIELD_LABELS[field];
}

export function formatPresence(presence: FieldPresence): string {
  return PRESENCE_LABELS[presence];
}

export function formatFieldValue(value: FieldValue | null): string {
  if (!value) return "unavailable";
  if (value.presence === "missing") return "missing";
  if (value.presence === "empty") return '""';
  return value.value ?? "";
}

export function formatRevisionKind(kind: RevisionKind): string {
  return REVISION_LABELS[kind];
}

export function formatIncompleteReason(reason: IncompleteReason): string {
  return INCOMPLETE_LABELS[reason];
}

export function formatIssue(item: ValidationIssue): string {
  return formatIssueRef(item);
}

export function formatAssetIdentity(code: string, issuer: string): string {
  return `${code}:${issuer}`;
}

export function formatSummary(value: string): string {
  return value.trim();
}
