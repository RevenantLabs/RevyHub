import { describe, expect, it } from "vitest";
import { collectAndDeduplicateOfferEvidence } from "@/features/offer-fill-reconciler/lib/offer-evidence";
import {
  BOUNDARY_BUYING_ASSET,
  BOUNDARY_OFFER_ID,
  BOUNDARY_SELLING_ASSET,
  boundaryCancelBundle,
} from "@/features/offer-fill-reconciler/fixtures/boundary.fixture";
import {
  NORMAL_BUYING_ASSET,
  NORMAL_OFFER_ID,
  NORMAL_SELLING_ASSET,
  normalEvidenceBundle,
} from "@/features/offer-fill-reconciler/fixtures/normal.fixture";

describe("offer-evidence", () => {
  it("preserves chronological operation order across sources", () => {
    const collected = collectAndDeduplicateOfferEvidence({
      offerId: NORMAL_OFFER_ID,
      sellingAsset: NORMAL_SELLING_ASSET,
      buyingAsset: NORMAL_BUYING_ASSET,
      evidenceJson: normalEvidenceBundle,
    });
    expect(collected.timeline.map((r) => r.operationOrder)).toEqual([
      1, 2, 3, 4, 5,
    ]);
    expect(collected.contradictions).toEqual([]);
  });

  it("deduplicates identical repeated records and isolates asset mismatches into contradictions", () => {
    const collected = collectAndDeduplicateOfferEvidence({
      offerId: BOUNDARY_OFFER_ID,
      sellingAsset: BOUNDARY_SELLING_ASSET,
      buyingAsset: BOUNDARY_BUYING_ASSET,
      evidenceJson: boundaryCancelBundle,
    });
    expect(collected.duplicateIdsDropped).toEqual(["eff-201"]);
    expect(collected.contradictions).toHaveLength(1);
    expect(collected.contradictions[0]?.recordId).toBe("trade-wrong-issuer");
  });
});
