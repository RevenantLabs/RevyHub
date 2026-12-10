import { describe, expect, it } from "vitest";
import {
  formatAmountWithAsset,
  stroopsToDecimalString,
} from "@/features/offer-fill-reconciler/lib/format";
import { NORMAL_SELLING_ASSET } from "@/features/offer-fill-reconciler/fixtures/normal.fixture";

describe("offer-fill-reconciler format", () => {
  it("formats stroops cleanly via BigInt without floating rounding", () => {
    expect(stroopsToDecimalString(BigInt("90071992547409931"))).toBe(
      "9007199254.7409931",
    );
    expect(formatAmountWithAsset("2800000000", "native")).toBe("280 XLM");
    expect(formatAmountWithAsset("700000000", NORMAL_SELLING_ASSET)).toBe(
      "70 USDC",
    );
  });
});
