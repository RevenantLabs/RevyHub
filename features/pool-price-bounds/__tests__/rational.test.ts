import { describe, expect, it } from "vitest";
import {
  compareRationals,
  parsePriceComponent,
  parseRationalPrice,
  reduceSigned,
  subtractRationals
} from "@/features/pool-price-bounds/lib/rational";

describe("rational helpers", () => {
  it("compares unreduced prices with cross products", () => {
    expect(compareRationals({ n: 2n, d: 4n }, { n: 1n, d: 2n })).toBe(0);
    expect(compareRationals({ n: 1n, d: 4n }, { n: 3n, d: 4n })).toBe(-1);
  });

  it("reduces signed differences exactly", () => {
    expect(reduceSigned(-2n, 4n)).toEqual({ n: -1n, d: 2n });
    expect(subtractRationals({ n: 1n, d: 2n }, { n: 1n, d: 4n })).toEqual({ n: 1n, d: 4n });
  });

  it("accepts only positive int32 price components", () => {
    expect(parsePriceComponent(1)).toBe(1n);
    expect(parsePriceComponent("2147483647")).toBe(2_147_483_647n);
    expect(parsePriceComponent(0)).toBeNull();
    expect(parsePriceComponent("2147483648")).toBeNull();
    expect(parseRationalPrice({ n: 1, d: 0 })).toBeNull();
  });
});
