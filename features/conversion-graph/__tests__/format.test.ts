import { describe, expect, it } from "vitest";
import {
  formatAsset,
  formatAssetKey,
  formatValidationDetail
} from "@/features/conversion-graph/lib/format";
import { nativeAsset } from "@/features/conversion-graph/lib/asset-identity";
import { usdcIssuerA } from "@/features/conversion-graph/fixtures/conversionGraph.fixture";

describe("format helpers", () => {
  it("labels native XLM", () => {
    expect(formatAsset(nativeAsset())).toBe("XLM (native)");
    expect(formatAssetKey("native")).toBe("XLM (native)");
  });

  it("keeps the asset code when shortening an issuer", () => {
    expect(formatAssetKey(`USDC:${usdcIssuerA}`)).toMatch(/^USDC:/);
  });

  it("formats a venue row reference", () => {
    expect(
      formatValidationDetail({ field: "orderBooks[1].buying", row: 1, collection: "orderBooks" })
    ).toBe("orderBooks row 2 (orderBooks[1].buying)");
  });
});
