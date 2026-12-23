export type FeePayerStatementErrorCode =
  | "empty_input"
  | "input_too_large"
  | "invalid_input"
  | "secret_key"
  | "invalid_json"
  | "invalid_shape"
  | "invalid_records"
  | "file_read_failed";

export type RecordIssueCode =
  | "not_object"
  | "missing_hash"
  | "invalid_hash"
  | "secret_key_field"
  | "invalid_source_account"
  | "invalid_fee_account"
  | "invalid_fee_charged"
  | "invalid_created_at"
  | "invalid_successful"
  | "invalid_inner_hash"
  | "invalid_outer_hash";

export type IncompleteReason =
  | "missing_fee_charged"
  | "missing_created_at"
  | "missing_successful"
  | "missing_payer"
  | "missing_outer_identity"
  | "conflicting_fee_charged"
  | "conflicting_payer";

export type ExclusionReason = "duplicate_identity" | "inner_outer_pair";

export type RecordKind = "classic" | "fee_bump_outer" | "fee_bump_inner";

export type StatementKind = "complete" | "incomplete" | "empty";

/** Document-level or row-level validation problem the user can act on. */
export interface ValidationIssue {
  /** 1-based record index, or `null` for a document-level field. */
  row: number | null;
  field: string;
  code: RecordIssueCode;
}

export interface ParsedStatementInput {
  records: unknown[];
}

export interface NormalizedRecord {
  row: number;
  hash: string;
  outerIdentity: string | null;
  kind: RecordKind;
  sourceAccount: string | null;
  feeAccount: string | null;
  /** Integer stroops as a decimal string. `null` when the field is absent. */
  feeCharged: string | null;
  createdAt: string | null;
  utcDay: string | null;
  successful: boolean | null;
  innerHash: string | null;
  network: string | null;
}

export interface ResolvedCharge {
  row: number;
  sourceRows: number[];
  hash: string;
  outerIdentity: string;
  kind: RecordKind;
  payer: string;
  innerSource: string | null;
  feeCharged: string;
  createdAt: string;
  utcDay: string;
  successful: boolean;
  network: string | null;
}

export interface IncompleteRecord {
  row: number;
  hash: string | null;
  outerIdentity: string | null;
  reasons: IncompleteReason[];
}

export interface Exclusion {
  row: number;
  hash: string;
  keptRow: number;
  outerIdentity: string;
  reason: ExclusionReason;
}

export interface PayerResolution {
  resolved: ResolvedCharge[];
  incomplete: IncompleteRecord[];
  exclusions: Exclusion[];
  normalized: NormalizedRecord[];
}

export interface DailyFeeItem {
  row: number;
  hash: string;
  outerIdentity: string;
  feeCharged: string;
  successful: boolean;
}

export interface DailyFeeGroup {
  payer: string;
  utcDay: string;
  successfulStroops: string;
  failedStroops: string;
  successfulCount: number;
  failedCount: number;
  items: DailyFeeItem[];
}

export interface FeePayerStatementReport {
  kind: StatementKind;
  resolution: PayerResolution;
  days: DailyFeeGroup[];
  chargedCount: number;
  successfulStroops: string;
  failedStroops: string;
}

export type StatementSource = { kind: "text" } | { kind: "file"; name: string };
