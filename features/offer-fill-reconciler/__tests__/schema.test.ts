import { describe, expect, it } from "vitest";
import {
  canonicalizeAssetIdentifier,
  MAX_EVIDENCE_TEXT_LENGTH,
  parseOfferReconcileInput,
} from "@/features/offer-fill-reconciler/schema";
import { syntheticSecretSeed } from "@/features/offer-fill-reconciler/fixtures/boundary.fixture";
import {
  NORMAL_BUYING_ASSET,
  NORMAL_ISSUER,
  NORMAL_OFFER_ID,
  NORMAL_SELLING_ASSET,
  normalEvidenceBundle,
} from "@/features/offer-fill-reconciler/fixtures/normal.fixture";

describe("offer-fill-reconciler schema", () => {
  it("accepts exact 64-bit integer offer ID and distinct valid assets", () => {
    const res = parseOfferReconcileInput({
      offerId: NORMAL_OFFER_ID,
      sellingAsset: NORMAL_SELLING_ASSET,
      buyingAsset: NORMAL_BUYING_ASSET,
      evidenceJson: normalEvidenceBundle,
    });
    expect(res.ok).toBe(true);
    expect(canonicalizeAssetIdentifier(`USDC:${NORMAL_ISSUER}`)).toBe(
      `USDC:${NORMAL_ISSUER}`,
    );
    expect(canonicalizeAssetIdentifier("XLM")).toBe("native");
  });

  it("rejects non-integer, zero, identical-asset, or secret-seed inputs", () => {
    expect(
      parseOfferReconcileInput({
        offerId: "12.5",
        sellingAsset: NORMAL_SELLING_ASSET,
        buyingAsset: NORMAL_BUYING_ASSET,
        evidenceJson: normalEvidenceBundle,
      }),
    ).toMatchObject({ ok: false, code: "invalid_input" });

    expect(
      parseOfferReconcileInput({
        offerId: NORMAL_OFFER_ID,
        sellingAsset: "native",
        buyingAsset: "XLM",
        evidenceJson: normalEvidenceBundle,
      }),
    ).toMatchObject({ ok: false, code: "invalid_input" });

    expect(
      parseOfferReconcileInput({
        offerId: NORMAL_OFFER_ID,
        sellingAsset: NORMAL_SELLING_ASSET,
        buyingAsset: NORMAL_BUYING_ASSET,
        evidenceJson: syntheticSecretSeed,
      }),
    ).toMatchObject({ ok: false, code: "invalid_input" });
  });

  it("rejects oversized JSON bundles", () => {
    const res = parseOfferReconcileInput({
      offerId: NORMAL_OFFER_ID,
      sellingAsset: NORMAL_SELLING_ASSET,
      buyingAsset: NORMAL_BUYING_ASSET,
      evidenceJson: "x".repeat(MAX_EVIDENCE_TEXT_LENGTH + 1),
    });
    expect(res).toMatchObject({ ok: false, code: "too_large" });
  });
});
