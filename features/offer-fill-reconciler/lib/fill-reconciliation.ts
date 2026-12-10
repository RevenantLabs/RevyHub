import { safeDecimalToStroops } from "@/features/offer-fill-reconciler/lib/format";
import { OfferEvidenceError } from "@/features/offer-fill-reconciler/lib/offerFillReconciler.errors";
import type {
  DeduplicatedOfferEvidence,
  OfferReconciliationResult,
  ReconciledOfferOutcome,
} from "@/features/offer-fill-reconciler/types";

/**
 * Reconcile offer lifecycle, partial fills, edits, and removal evidence without
 * assuming removal proves a full fill.
 */
export function reconcileOfferTimeline(
  evidence: DeduplicatedOfferEvidence,
): OfferReconciliationResult {
  const evidenceGaps: string[] = [];
  let totalSoldStroops = BigInt(0);
  let totalBoughtStroops = BigInt(0);
  let initialCommittedStroops: bigint | null = null;
  let latestCommittedStroops: bigint | null = null;
  let explicitZeroCancelOp = false;
  let removalObserved = false;
  let fillCount = 0;
  let editCount = 0;

  for (const row of evidence.timeline) {
    if (row.kind === "manage_offer_op") {
      if (row.offerAmount !== undefined) {
        const amt = safeDecimalToStroops(row.offerAmount);
        if (amt === null) {
          throw new OfferEvidenceError(
            "malformed_data",
            `Invalid amount on operation ${row.id}.`,
          );
        }
        if (amt === BigInt(0)) {
          explicitZeroCancelOp = true;
        } else if (initialCommittedStroops === null) {
          initialCommittedStroops = amt;
          latestCommittedStroops = amt;
        } else {
          editCount += 1;
          // Operation amount represents remaining amount set by the edit;
          // total committed target becomes already filled + new remaining amount.
          latestCommittedStroops = totalSoldStroops + amt;
        }
      }
      continue;
    }

    if (row.kind === "offer_created") {
      const amt = safeDecimalToStroops(row.offerAmount);
      if (amt !== null) {
        if (initialCommittedStroops === null) initialCommittedStroops = amt;
        latestCommittedStroops = amt;
      }
      continue;
    }

    if (row.kind === "offer_updated") {
      editCount += 1;
      const amt = safeDecimalToStroops(row.offerAmount);
      if (amt !== null) {
        latestCommittedStroops = totalSoldStroops + amt;
      }
      continue;
    }

    if (row.kind === "trade_fill") {
      const sold = safeDecimalToStroops(row.soldAmount);
      const bought = safeDecimalToStroops(row.boughtAmount);
      if (sold === null || bought === null) {
        evidenceGaps.push(
          `Trade record ${row.id} omitted sold_amount or bought_amount and could not be summed.`,
        );
        continue;
      }
      fillCount += 1;
      totalSoldStroops += sold;
      totalBoughtStroops += bought;
      continue;
    }

    if (row.kind === "offer_removed") {
      removalObserved = true;
    }
  }

  let remainingUnexplainedStroops: string | null = null;
  if (latestCommittedStroops !== null) {
    const diff = latestCommittedStroops - totalSoldStroops;
    remainingUnexplainedStroops = diff.toString();
  }

  let outcome: ReconciledOfferOutcome;
  if (evidence.timeline.length === 0) {
    outcome = "no_matching_evidence";
    evidenceGaps.push(
      `No records matched offer ${evidence.offerId} (${evidence.sellingAsset} -> ${evidence.buyingAsset}).`,
    );
  } else if (removalObserved || explicitZeroCancelOp) {
    if (fillCount === 0) {
      outcome = explicitZeroCancelOp
        ? "cancelled_no_fill"
        : "removed_without_fill_evidence";
      if (!explicitZeroCancelOp) {
        evidenceGaps.push(
          "Offer removal observed with zero trade fills; verify whether a cancellation operation occurred earlier or history is incomplete.",
        );
      }
    } else if (
      latestCommittedStroops !== null &&
      totalSoldStroops >= latestCommittedStroops
    ) {
      outcome = "filled_in_full";
    } else {
      outcome = "cancelled_or_removed_partial";
      evidenceGaps.push(
        latestCommittedStroops !== null
          ? "Offer was removed before cumulative trade fills reached the committed selling amount."
          : "Offer removal occurred with partial trade records, but committed initial amount is missing from this history slice.",
      );
    }
  } else if (fillCount > 0) {
    outcome = "open_partial";
  } else {
    outcome = "open_unfilled";
  }

  if (evidence.duplicateIdsDropped.length > 0) {
    evidenceGaps.push(
      `Deduplicated ${evidence.duplicateIdsDropped.length} repeated record(s) by stable ID.`,
    );
  }

  return {
    offerId: evidence.offerId,
    sellingAsset: evidence.sellingAsset,
    buyingAsset: evidence.buyingAsset,
    outcome,
    totalSoldStroops: totalSoldStroops.toString(),
    totalBoughtStroops: totalBoughtStroops.toString(),
    initialCommittedStroops: initialCommittedStroops?.toString() ?? null,
    latestEditedStroops: latestCommittedStroops?.toString() ?? null,
    remainingUnexplainedStroops,
    fillCount,
    editCount,
    removalObserved,
    timeline: evidence.timeline,
    duplicateIdsDropped: evidence.duplicateIdsDropped,
    contradictions: evidence.contradictions,
    evidenceGaps,
  };
}
