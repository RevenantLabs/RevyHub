export type RecipientReadinessErrorCode =
  | "empty_input"
  | "input_too_large"
  | "invalid_input"
  | "secret_key"
  | "invalid_json"
  | "invalid_document"
  | "missing_field"
  | "invalid_asset_code"
  | "native_asset_unsupported"
  | "invalid_issuer"
  | "invalid_payments"
  | "invalid_snapshots"
  | "too_many_rows"
  | "too_many_snapshots"
  | "invalid_payment"
  | "invalid_destination"
  | "invalid_amount"
  | "invalid_snapshot"
  | "invalid_snapshot_account"
  | "duplicate_snapshot"
  | "invalid_trustline"
  | "invalid_trustline_amount"
  | "invalid_authorization";

/** One actionable validation problem, with a row or field path the user can find. */
export interface ValidationIssue {
  code: RecipientReadinessErrorCode;
  field: string;
  row?: number;
  snapshotIndex?: number;
  trustlineIndex?: number;
}

export interface IssuedAsset {
  code: string;
  issuer: string;
}

export interface PaymentInput {
  /** 1-based position in the payments array. */
  row: number;
  destination: string;
  amount: string;
  amountStroops: bigint;
}

export interface TrustlineSnapshot {
  assetCode: string;
  assetIssuer: string;
  balance: string;
  limit: string;
  buyingLiabilities: string;
  sellingLiabilities: string;
  isAuthorized: boolean;
  isAuthorizedToMaintainLiabilities: boolean;
  balanceStroops: bigint;
  limitStroops: bigint;
  buyingLiabilitiesStroops: bigint;
}

export interface AccountSnapshot {
  accountId: string;
  trustlines: TrustlineSnapshot[];
}

export interface ReadinessDocument {
  asset: IssuedAsset;
  payments: PaymentInput[];
  snapshots: AccountSnapshot[];
}

export type JoinKind = "issuer" | "joined" | "missing_snapshot" | "missing_trustline";

export interface IndexedPayment {
  row: number;
  destination: string;
  amount: string;
  amountStroops: bigint;
  joinKind: JoinKind;
  snapshot: AccountSnapshot | null;
  trustline: TrustlineSnapshot | null;
}

export type LedgerVerdict =
  | "ready"
  | "issuer_return"
  | "authorization_blocker"
  | "capacity_shortfall"
  | "missing_trustline"
  | "missing_snapshot";

export interface CapacityLine {
  row: number;
  destination: string;
  amount: string;
  verdict: LedgerVerdict;
  remainingBefore: string | null;
  remainingAfter: string | null;
  buyingLiabilities: string | null;
  shortfall: string | null;
}

export type ResultKind = "empty" | "complete" | "incomplete_evidence";

export interface ReadinessReport {
  asset: IssuedAsset;
  kind: ResultKind;
  index: IndexedPayment[];
  ledger: CapacityLine[];
  readyCount: number;
  blockedCount: number;
  incompleteCount: number;
}

export type ReadinessSource = { kind: "text" } | { kind: "file"; name: string };
