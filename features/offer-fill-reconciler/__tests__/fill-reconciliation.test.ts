import { describe, expect, it } from "vitest";
import { collectAndDeduplicateOfferEvidence } from "@/features/offer-fill-reconciler/lib/offer-evidence";
import { reconcileOfferTimeline } from "@/features/offer-fill-reconciler/lib/fill-reconciliation";
import {
  BOUNDARY_BUYING_ASSET,
  BOUNDARY_OFFER_ID,
  BOUNDARY_SELLING_ASSET,
  boundaryCancelBundle,
  removalWithoutFillsBundle,
} from "@/features/offer-fill-reconciler/fixtures/boundary.fixture";
import {
  NORMAL_BUYING_ASSET,
  NORMAL_OFFER_ID,
  NORMAL_SELLING_ASSET,
  normalEvidenceBundle,
} from "@/features/offer-fill-reconciler/fixtures/normal.fixture";

describe("fill-reconciliation", () => {
  it("reconciles an offer edited between partial fills to filled_in_full without double counting", () => {
    const ev = collectAndDeduplicateOfferEvidence({
      offerId: NORMAL_OFFER_ID,
      sellingAsset: NORMAL_SELLING_ASSET,
      buyingAsset: NORMAL_BUYING_ASSET,
      evidenceJson: normalEvidenceBundle,
    });
    const out = reconcileOfferTimeline(ev);
    expect(out.outcome).toBe("filled_in_full");
    expect(out.fillCount).toBe(2);
    expect(out.totalSoldStroops).toBe("700000000");
    expect(out.totalBoughtStroops).toBe("2800000000");
    expect(out.remainingUnexplainedStroops).toBe("0");
  });

  it("distinguishes explicit zero-amount cancellation from orphan removal without fill proof", () => {
    const cancelEv = collectAndDeduplicateOfferEvidence({
      offerId: BOUNDARY_OFFER_ID,
      sellingAsset: BOUNDARY_SELLING_ASSET,
      buyingAsset: BOUNDARY_BUYING_ASSET,
      evidenceJson: boundaryCancelBundle,
    });
    expect(reconcileOfferTimeline(cancelEv).outcome).toBe("cancelled_no_fill");

    const orphanEv = collectAndDeduplicateOfferEvidence({
      offerId: BOUNDARY_OFFER_ID,
      sellingAsset: BOUNDARY_SELLING_ASSET,
      buyingAsset: BOUNDARY_BUYING_ASSET,
      evidenceJson: removalWithoutFillsBundle,
    });
    const orphanOut = reconcileOfferTimeline(orphanEv);
    expect(orphanOut.outcome).toBe("removed_without_fill_evidence");
    expect(orphanOut.evidenceGaps.length).toBeGreaterThan(0);
  });
});
