import { describe, expect, it } from "vitest";
import { reconcileOfferFillEvidence } from "@/features/offer-fill-reconciler/lib/offerFillReconciler";
import {
  NORMAL_BUYING_ASSET,
  NORMAL_OFFER_ID,
  NORMAL_SELLING_ASSET,
  normalEvidenceBundle,
} from "@/features/offer-fill-reconciler/fixtures/normal.fixture";

describe("reconcileOfferFillEvidence", () => {
  it("returns reconciled totals on valid input", () => {
    const res = reconcileOfferFillEvidence({
      offerId: NORMAL_OFFER_ID,
      sellingAsset: NORMAL_SELLING_ASSET,
      buyingAsset: NORMAL_BUYING_ASSET,
      evidenceJson: normalEvidenceBundle,
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.fillCount).toBe(2);
      expect(res.value.editCount).toBe(1);
    }
  });

  it("maps invalid JSON to malformed_data", () => {
    const res = reconcileOfferFillEvidence({
      offerId: NORMAL_OFFER_ID,
      sellingAsset: NORMAL_SELLING_ASSET,
      buyingAsset: NORMAL_BUYING_ASSET,
      evidenceJson: "{not-json",
    });
    expect(res).toEqual({ ok: false, code: "malformed_data", detail: undefined });
  });
});
