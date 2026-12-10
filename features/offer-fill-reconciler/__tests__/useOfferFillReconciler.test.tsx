import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useOfferFillReconciler } from "@/features/offer-fill-reconciler/hooks/useOfferFillReconciler";
import { syntheticSecretSeed } from "@/features/offer-fill-reconciler/fixtures/boundary.fixture";
import {
  NORMAL_BUYING_ASSET,
  NORMAL_OFFER_ID,
  NORMAL_SELLING_ASSET,
  normalEvidenceBundle,
} from "@/features/offer-fill-reconciler/fixtures/normal.fixture";

describe("useOfferFillReconciler", () => {
  it("handles idle -> success, timeline filtering, reset, and secret-seed redaction", () => {
    const { result } = renderHook(() => useOfferFillReconciler());
    expect(result.current.state.status).toBe("idle");

    act(() => {
      result.current.submit({
        offerId: NORMAL_OFFER_ID,
        sellingAsset: NORMAL_SELLING_ASSET,
        buyingAsset: NORMAL_BUYING_ASSET,
        evidenceJson: normalEvidenceBundle,
      });
    });

    expect(result.current.state.status).toBe("success");
    expect(result.current.visibleTimeline).toHaveLength(5);

    act(() => {
      result.current.setFilter("fills");
    });
    expect(result.current.visibleTimeline).toHaveLength(2);

    act(() => {
      result.current.reset();
    });
    expect(result.current.state.status).toBe("idle");

    act(() => {
      result.current.submit({
        offerId: NORMAL_OFFER_ID,
        sellingAsset: NORMAL_SELLING_ASSET,
        buyingAsset: NORMAL_BUYING_ASSET,
        evidenceJson: syntheticSecretSeed,
      });
    });
    expect(result.current.state).toEqual({ status: "error", code: "invalid_input" });
    expect(result.current.redactions).toBe(1);
    expect(JSON.stringify(result.current.state)).not.toContain(syntheticSecretSeed);
  });
});
