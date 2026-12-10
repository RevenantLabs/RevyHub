import type {
  OfferEvidenceFilter,
  OfferFillErrorCode,
  ReconciledOfferOutcome,
} from "@/features/offer-fill-reconciler/types";

export const copy = {
  offerIdLabel: "Offer ID (exact 64-bit integer string)",
  offerIdHint: "Positive integer offer identifier from Horizon.",
  sellingAssetLabel: "Selling asset",
  sellingAssetHint: "Use native/XLM or CODE:GISSUER.",
  buyingAssetLabel: "Buying asset",
  buyingAssetHint: "Must differ from selling asset.",
  evidenceLabel: "Horizon operations, effects, and trades JSON",
  evidenceHint:
    "Paste a JSON bundle { operations: [...], effects: [...], trades: [...] }.",
  submit: "Reconcile offer evidence",
  loadNormalExample: "Load edited partial-fill example",
  loadBoundaryExample: "Load cancel / duplicate boundary example",
  emptyTitle: "No offer evidence reconciled yet",
  emptyDescription:
    "Enter an exact offer ID, its selling/buying asset pair, and Horizon operation/effect/trade JSON records.",
  resultTitle: "Offer reconciliation overview",
  timelineTitle: "Ordered evidence timeline",
  gapsTitle: "Contradictions and missing evidence",
  filterLabel: "Filter timeline",
  noMatchingRows: "No records match the selected evidence filter.",
  copySummaryLabel: "Copy reconciliation JSON",
} as const;

export const outcomeLabels: Record<ReconciledOfferOutcome, string> = {
  filled_in_full: "Filled in full (matched trades)",
  cancelled_no_fill: "Cancelled with zero fills",
  cancelled_or_removed_partial: "Removed after partial fills",
  removed_without_fill_evidence: "Removed without fill evidence (unverified)",
  open_partial: "Open or in-progress with partial fills",
  open_unfilled: "Created/updated with no fills recorded",
  no_matching_evidence: "No records matched this offer ID",
};

export const filterLabels: Record<OfferEvidenceFilter, string> = {
  all: "All evidence",
  fills: "Trades & fills",
  edits_removals: "Creates, edits & removals",
};

export const errorCopy: Record<
  OfferFillErrorCode,
  { title: string; description: string }
> = {
  empty_input: {
    title: "Complete offer ID, asset pair, and JSON bundle",
    description:
      "Provide the offer ID, selling/buying assets, and Horizon JSON records before reconciling.",
  },
  invalid_input: {
    title: "Offer ID or asset pair rejected",
    description:
      "Verify offer ID is a positive integer string, selling and buying assets are distinct valid identifiers, and no secret seeds (S...) are pasted.",
  },
  malformed_data: {
    title: "Evidence JSON could not be parsed",
    description:
      "Confirm the pasted JSON is an object or array of Horizon operation, effect, and trade records.",
  },
  unsupported_variant: {
    title: "Unsupported Horizon record format",
    description:
      "Only Stellar offer operations, effects (offer_created, offer_updated, offer_removed, trade), and trade records are supported.",
  },
  too_large: {
    title: "Evidence bundle exceeds offline cap",
    description:
      "Keep JSON bundles under 131,072 characters and 400 records for bounded offline reconciliation.",
  },
};
