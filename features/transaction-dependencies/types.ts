export type TransactionDependenciesErrorCode =
  | "empty_input"
  | "invalid_input"
  | "input_too_large"
  | "invalid_json"
  | "secret_key"
  | "signed_material"
  | "unsupported_format"
  | "invalid_document";

export type FieldIssueCode =
  | "missing_field"
  | "invalid_field"
  | "invalid_address"
  | "invalid_amount"
  | "invalid_asset"
  | "duplicate_draft_id"
  | "too_many_drafts"
  | "too_many_operations"
  | "empty_operations";

export const DOCUMENT_FORMAT = "revyhub.decoded-drafts.v1";

export const SUPPORTED_NETWORKS = ["testnet", "mainnet", "futurenet"] as const;
export type DocumentNetwork = (typeof SUPPORTED_NETWORKS)[number];

export const SUPPORTED_OPERATIONS = ["createAccount", "changeTrust", "payment"] as const;
export type SupportedOperationType = (typeof SUPPORTED_OPERATIONS)[number];

export interface AssetIdentity {
  /** `native`, or `CODE:ISSUER` — never the code on its own. */
  key: string;
  code: string;
  issuer: string | null;
  isNative: boolean;
}

export type Artifact =
  | { kind: "account"; account: string }
  | { kind: "trustline"; account: string; assetKey: string };

export interface ValidationIssue {
  path: string;
  code: FieldIssueCode;
}

export interface CreateAccountOperation {
  index: number;
  type: "createAccount";
  sourceAccount: string;
  destination: string;
  startingBalance: string;
}

export interface ChangeTrustOperation {
  index: number;
  type: "changeTrust";
  sourceAccount: string;
  asset: AssetIdentity;
  limit: string;
}

export interface PaymentOperation {
  index: number;
  type: "payment";
  sourceAccount: string;
  destination: string;
  asset: AssetIdentity;
  amount: string;
}

export type DecodedOperation = CreateAccountOperation | ChangeTrustOperation | PaymentOperation;

export interface ExcludedOperation {
  index: number;
  type: string;
}

export interface DecodedDraft {
  index: number;
  id: string;
  sourceAccount: string;
  operations: DecodedOperation[];
  exclusions: ExcludedOperation[];
}

export interface TrustlineEvidence {
  account: string;
  asset: AssetIdentity;
}

export interface LedgerEvidence {
  present: boolean;
  accounts: string[];
  trustlines: TrustlineEvidence[];
}

export interface DecodedDocument {
  format: typeof DOCUMENT_FORMAT;
  network: DocumentNetwork;
  drafts: DecodedDraft[];
  evidence: LedgerEvidence;
}

export type RequirementKind =
  | "source_exists"
  | "destination_exists"
  | "account_absent"
  | "source_trustline"
  | "destination_trustline"
  | "trustline_exists";

export interface ExtractedRequirement {
  kind: RequirementKind;
  account: string;
  asset: AssetIdentity | null;
  operationIndex: number;
  satisfiedInternally: boolean;
}

export interface ExtractedProduction {
  artifact: Artifact;
  operationIndex: number;
}

export interface OperationRequirements {
  index: number;
  type: SupportedOperationType;
  sourceAccount: string;
  destination: string | null;
  asset: AssetIdentity | null;
  amount: string | null;
  limit: string | null;
  startingBalance: string | null;
  requires: ExtractedRequirement[];
  produces: ExtractedProduction[];
}

export interface DraftRequirements {
  id: string;
  index: number;
  sourceAccount: string;
  operations: OperationRequirements[];
  exclusions: ExcludedOperation[];
  /** Requirements not satisfied by an earlier operation in the same draft. */
  requires: ExtractedRequirement[];
  produces: ExtractedProduction[];
}

export type UnresolvedKind =
  | "missing_account"
  | "missing_trustline"
  | "incomplete_account"
  | "incomplete_trustline"
  | "account_already_exists"
  | "duplicate_producer";

export interface UnresolvedPrerequisite {
  kind: UnresolvedKind;
  draftId: string;
  operationIndex: number;
  account: string;
  asset: AssetIdentity | null;
}

export type DependencyReason = "account" | "trustline";

export interface DependencyEdge {
  from: string;
  to: string;
  reason: DependencyReason;
  account: string;
  asset: AssetIdentity | null;
}

export interface DependencyOrderResult {
  ordered: string[];
  cycles: string[][];
  unresolved: UnresolvedPrerequisite[];
  blocked: string[];
  edges: DependencyEdge[];
}

export type ResultKind = "empty" | "ordered" | "incomplete" | "unresolved" | "cycle";

export interface TransactionDependenciesResult {
  network: DocumentNetwork;
  draftCount: number;
  resultKind: ResultKind;
  evidencePresent: boolean;
  requirements: DraftRequirements[];
  order: DependencyOrderResult;
}

export type DraftSource = { kind: "text" } | { kind: "file"; name: string } | { kind: "sample" };
