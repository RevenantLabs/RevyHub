import { describe, expect, it } from "vitest";
import {
  formatRational,
  formatRelation,
  formatSignedRational,
  formatWithinRange
} from "@/features/pool-price-bounds/lib/format";
import { copy } from "@/features/pool-price-bounds/copy";

describe("format helpers", () => {
  it("renders rationals without converting through Number", () => {
    expect(formatRational({ n: 1n, d: 2n })).toBe("1/2");
    expect(formatSignedRational({ n: -1n, d: 4n })).toBe("-1/4");
    expect(formatSignedRational({ n: 0n, d: 1n })).toBe("0/1");
  });

  it("uses copy for verdicts and relations", () => {
    expect(formatWithinRange(true)).toBe(copy.withinRange);
    expect(formatRelation("equal")).toBe(copy.relationNames.equal);
  });
});
