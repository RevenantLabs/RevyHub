export type PayoutDuplicatesErrorCode =
  | "empty_input"
  | "input_too_large"
  | "secret_key_rejected"
  | "malformed_json"
  | "invalid_document"
  | "missing_earlier_batch"
  | "missing_next_batch"
  | "invalid_batch_id"
  | "invalid_network"
  | "too_many_rows"
  | "invalid_row"
  | "invalid_destination"
  | "invalid_amount"
  | "invalid_issuer"
  | "invalid_asset_code"
  | "missing_issuer"
  | "unexpected_issuer_for_native"
  | "invalid_memo_type"
  | "invalid_reference"
  | "empty_result"
  | "incomplete_evidence"
  | "unexpected_failure";

export type NetworkName = "testnet" | "public" | "futurenet";

export type MemoType = "none" | "text" | "id" | "hash" | "return";

export type BatchRole = "earlier" | "next";

export interface ValidationIssue {
  path: string;
  code: PayoutDuplicatesErrorCode;
}

export interface ReviewFailure {
  code: PayoutDuplicatesErrorCode;
  issues: ValidationIssue[];
}

export interface RawPayoutRow {
  path: string;
  index: number;
  rowRef: string;
  reference: string | null;
  destination: string;
  amount: string;
  assetCode: string;
  issuer: string | null;
  memoType: string;
  network: string | null;
}

export interface RawPayoutBatch {
  role: BatchRole;
  id: string;
  path: string;
  rows: RawPayoutRow[];
}

export interface RawPayoutDocument {
  network: string | null;
  earlier: RawPayoutBatch;
  next: RawPayoutBatch;
}

export interface SourceRef {
  batchRole: BatchRole;
  batchId: string;
  rowRef: string;
  path: string;
  index: number;
}

export interface OriginalPayoutFields {
  destination: string;
  network: string | null;
  memoType: string;
  issuer: string | null;
  amount: string;
  assetCode: string;
  reference: string | null;
}

export interface NormalizedPayout {
  destination: string;
  network: NetworkName;
  memoType: MemoType;
  issuer: string | null;
  assetCode: string;
  assetKey: string;
  amount: string;
  stroops: bigint;
  muxedId: string | null;
  baseDestination: string;
}

export interface FingerprintExclusion {
  path: string;
  field: string;
  reason: string;
}

export interface PayoutFingerprint {
  key: string;
  source: SourceRef;
  reference: string | null;
  original: OriginalPayoutFields;
  normalized: NormalizedPayout;
  exclusions: FingerprintExclusion[];
}

export type OverlapKind =
  | "exact_match"
  | "reference_conflict"
  | "intentional_repeat"
  | "unmatched_earlier"
  | "unmatched_next";

export interface ExactMatch {
  kind: "exact_match";
  key: string;
  earlier: SourceRef;
  next: SourceRef;
  earlierReference: string | null;
  nextReference: string | null;
}

export interface ReferenceConflict {
  kind: "reference_conflict";
  reference: string;
  earlier: SourceRef;
  next: SourceRef;
  earlierKey: string;
  nextKey: string;
  changedFields: string[];
}

export interface IntentionalRepeat {
  kind: "intentional_repeat";
  key: string;
  source: SourceRef;
  pairedEarlier: SourceRef | null;
  occurrenceInBatch: number;
}

export interface UnmatchedRow {
  kind: "unmatched_earlier" | "unmatched_next";
  key: string;
  source: SourceRef;
}

export interface AnnotatedRow {
  fingerprint: PayoutFingerprint;
  status: OverlapKind;
}

export interface OverlapReview {
  exactMatches: ExactMatch[];
  referenceConflicts: ReferenceConflict[];
  intentionalRepeats: IntentionalRepeat[];
  unmatchedEarlier: UnmatchedRow[];
  unmatchedNext: UnmatchedRow[];
  annotatedRows: AnnotatedRow[];
  retainedRowCount: number;
}

export type ReviewOutcome = "compared" | "empty" | "incomplete";

export interface ReviewResult {
  outcome: ReviewOutcome;
  network: NetworkName | null;
  earlierBatchId: string;
  nextBatchId: string;
  fingerprints: PayoutFingerprint[];
  overlap: OverlapReview;
  limitation: "one_batch_empty" | null;
}
