export const TRACKED_FIELDS = ["name", "desc", "image", "status"] as const;

export type TrackedField = (typeof TRACKED_FIELDS)[number];

export type FieldPresence = "missing" | "empty" | "present";

export interface FieldValue {
  presence: FieldPresence;
  /** `null` when the key is absent; `""` when declared empty. */
  value: string | null;
}

export interface ValidationIssue {
  code: MetadataHistoryErrorCode;
  path: string;
  line?: number;
  field?: string;
}

export interface CurrencyDeclaration {
  snapshotId: string;
  declarationIndex: number;
  headerLine: number;
  code: FieldValue;
  issuer: FieldValue;
  fields: Record<TrackedField, FieldValue>;
}

export type ExclusionReason = "code_mismatch" | "issuer_mismatch" | "missing_identity";

export interface SnapshotExclusion {
  declarationIndex: number;
  headerLine: number;
  reason: ExclusionReason;
  code: string | null;
  issuer: string | null;
}

export type MatchKind = "unique" | "absent" | "ambiguous";

export interface SnapshotMatch {
  kind: MatchKind;
  declarations: CurrencyDeclaration[];
}

export interface NormalizedSnapshot {
  id: string;
  exportedAt: string;
  declarations: CurrencyDeclaration[];
  match: SnapshotMatch;
  exclusions: SnapshotExclusion[];
}

export type RevisionKind =
  | "unchanged"
  | "added"
  | "removed"
  | "emptied"
  | "filled"
  | "updated"
  | "restored"
  | "incomparable";

export interface FieldRevision {
  id: string;
  field: TrackedField;
  fromSnapshotId: string;
  toSnapshotId: string;
  kind: RevisionKind;
  previous: FieldValue | null;
  next: FieldValue | null;
  fromDeclarationIndex: number | null;
  toDeclarationIndex: number | null;
}

export type IncompleteReason =
  | "single_export"
  | "asset_absent"
  | "ambiguous_duplicate"
  | "missing_identity_fields";

export type ResultKind = "changes" | "empty" | "incomplete";

export interface MetadataHistoryInput {
  code: string;
  issuer: string;
  exports: Array<{
    exportedAt: string;
    toml: string;
    annotation?: string;
  }>;
  annotation?: string;
  expectedOutput?: string;
}

export interface MetadataHistoryResult {
  kind: ResultKind;
  code: string;
  issuer: string;
  annotation: string | null;
  expectedOutput: string | null;
  snapshots: NormalizedSnapshot[];
  revisions: FieldRevision[];
  incompleteReasons: IncompleteReason[];
}

export type MetadataHistoryErrorCode =
  | "empty_input"
  | "input_too_large"
  | "secret_rejected"
  | "invalid_json"
  | "invalid_document"
  | "missing_code"
  | "invalid_code"
  | "missing_issuer"
  | "invalid_issuer"
  | "missing_exports"
  | "invalid_export"
  | "invalid_date"
  | "duplicate_export_date"
  | "too_many_exports"
  | "export_too_large"
  | "too_many_declarations"
  | "malformed_toml"
  | "request_failed";

export interface MetadataHistoryErrorDetail {
  issues: ValidationIssue[];
}
