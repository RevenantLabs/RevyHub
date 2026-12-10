export type OfferFillErrorCode =
  | "empty_input"
  | "invalid_input"
  | "malformed_data"
  | "unsupported_variant"
  | "too_large";

export type CanonicalAssetKey = string;

export interface AssetDescriptor {
  assetType: "native" | "credit_alphanum4" | "credit_alphanum12";
  assetCode?: string;
  assetIssuer?: string;
}

export interface RawOfferReconcileInput {
  offerId: string;
  sellingAsset: string;
  buyingAsset: string;
  evidenceJson: string;
}

export interface ValidatedOfferReconcileInput {
  offerId: string;
  sellingAsset: CanonicalAssetKey;
  buyingAsset: CanonicalAssetKey;
  evidenceJson: string;
}

export type OfferEvidenceKind =
  | "offer_created"
  | "offer_updated"
  | "offer_removed"
  | "trade_fill"
  | "manage_offer_op";

export interface RawOfferRecord {
  id: string;
  source: "operation" | "effect" | "trade";
  kind: OfferEvidenceKind;
  offerId: string;
  accountId?: string;
  ledgerSeq?: string;
  operationOrder: number;
  createdAt?: string;
  sellingAsset?: CanonicalAssetKey;
  buyingAsset?: CanonicalAssetKey;
  soldAmount?: string;
  boughtAmount?: string;
  offerAmount?: string;
  price?: string;
}

export interface ContradictionNote {
  recordId: string;
  reason: string;
}

export interface DeduplicatedOfferEvidence {
  offerId: string;
  sellingAsset: CanonicalAssetKey;
  buyingAsset: CanonicalAssetKey;
  timeline: RawOfferRecord[];
  duplicateIdsDropped: string[];
  contradictions: ContradictionNote[];
}

export type ReconciledOfferOutcome =
  | "filled_in_full"
  | "cancelled_no_fill"
  | "cancelled_or_removed_partial"
  | "removed_without_fill_evidence"
  | "open_partial"
  | "open_unfilled"
  | "no_matching_evidence";

export interface OfferReconciliationResult {
  offerId: string;
  sellingAsset: CanonicalAssetKey;
  buyingAsset: CanonicalAssetKey;
  outcome: ReconciledOfferOutcome;
  totalSoldStroops: string;
  totalBoughtStroops: string;
  initialCommittedStroops: string | null;
  latestEditedStroops: string | null;
  remainingUnexplainedStroops: string | null;
  fillCount: number;
  editCount: number;
  removalObserved: boolean;
  timeline: RawOfferRecord[];
  duplicateIdsDropped: string[];
  contradictions: ContradictionNote[];
  evidenceGaps: string[];
}

export type OfferEvidenceFilter = "all" | "fills" | "edits_removals";
