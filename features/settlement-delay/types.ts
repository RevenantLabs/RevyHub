export type SettlementDelayErrorCode =
  | "empty_input"
  | "invalid_input"
  | "input_too_large"
  | "secret_key_rejected"
  | "invalid_json"
  | "invalid_shape"
  | "invalid_records"
  | "too_many_records"
  | "file_read_failed";

/**
 * What is wrong with one field of one record.
 *
 * Record problems fail the whole report: a latency percentile computed from a
 * silently dropped row would look complete and be wrong.
 */
export type RecordIssueCode =
  | "not_an_object"
  | "missing_field"
  | "unexpected_type"
  | "secret_key_field"
  | "invalid_network"
  | "invalid_hash"
  | "invalid_timestamp"
  | "invalid_ledger"
  | "invalid_asset_issuer";

export type RecordCollection = "submissions" | "confirmations";

export interface ValidationIssue {
  collection: RecordCollection | "root";
  /** 1-based position in the named array; null for a document-level field. */
  index: number | null;
  field: string;
  code: RecordIssueCode;
}

export interface SubmissionRecord {
  collection: "submissions";
  /** 1-based position in the submissions array. */
  index: number;
  network: string;
  hash: string;
  submittedAt: string;
  /** Exact Unix milliseconds as a decimal integer string. */
  submittedAtMs: string;
  assetIssuer: string | null;
}

export interface ConfirmationRecord {
  collection: "confirmations";
  /** 1-based position in the confirmations array. */
  index: number;
  network: string;
  hash: string;
  confirmedAt: string;
  confirmedAtMs: string;
  ledger: string | null;
  assetIssuer: string | null;
}

export interface ParsedRecords {
  submissions: SubmissionRecord[];
  confirmations: ConfirmationRecord[];
}

export type JoinStatus = "confirmed" | "missing_confirmation" | "orphan_confirmation";

export type ExclusionReason =
  | "duplicate_confirmation"
  | "negative_first_delay"
  | "negative_last_delay";

export interface Exclusion {
  reason: ExclusionReason;
  collection: RecordCollection;
  index: number;
}

export interface JoinedPayment {
  /** Stable DOM id fragment derived from network and canonical hash. */
  id: string;
  network: string;
  /** Display hash: the first spelling seen, otherwise the confirmation spelling. */
  hash: string;
  submissions: SubmissionRecord[];
  confirmation: ConfirmationRecord | null;
  duplicateConfirmations: ConfirmationRecord[];
  status: JoinStatus;
  firstSubmittedAt: string | null;
  lastSubmittedAt: string | null;
  firstAttemptDelayMs: string | null;
  lastAttemptDelayMs: string | null;
  firstDelayValid: boolean;
  lastDelayValid: boolean;
  assetIssuers: string[];
  exclusions: Exclusion[];
}

export interface PercentileSet {
  p50: string;
  p90: string;
  p95: string;
  p99: string;
}

export interface DelaySeries {
  sampleSize: number;
  percentiles: PercentileSet | null;
  /** Sorted valid delays, in milliseconds, as decimal strings. */
  valuesMs: string[];
}

export interface DelayStatistics {
  firstAttempt: DelaySeries;
  lastAttempt: DelaySeries;
  confirmedCount: number;
  invalidDurationCount: number;
}

export type ReportOutcome = "complete" | "empty" | "incomplete";

export interface SettlementDelayReport {
  outcome: ReportOutcome;
  payments: JoinedPayment[];
  statistics: DelayStatistics;
  incompleteCount: number;
  invalidDurationCount: number;
}

export type SettlementDelaySource =
  | { kind: "text" }
  | { kind: "file"; name: string }
  | { kind: "sample" };
