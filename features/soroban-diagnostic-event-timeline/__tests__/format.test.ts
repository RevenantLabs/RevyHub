import { xdr } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import {
  formatContractIdShort,
  formatScValBounded,
} from "@/features/soroban-diagnostic-event-timeline/lib/format";
import { NORMAL_CONTRACT_ID } from "@/features/soroban-diagnostic-event-timeline/fixtures/normal.fixture";

describe("soroban-diagnostic-event-timeline format", () => {
  it("formats ScVal values losslessly and truncates deeply nested vectors at maxDepth", () => {
    const num = xdr.ScVal.scvU128(
      new xdr.UInt128Parts({
        hi: xdr.Uint64.fromString("1"),
        lo: xdr.Uint64.fromString("0"),
      }),
    );
    expect(formatScValBounded(num, 6)).toEqual({
      text: (BigInt(1) << BigInt(64)).toString(),
      truncated: false,
    });

    const deep = xdr.ScVal.scvVec([
      xdr.ScVal.scvVec([xdr.ScVal.scvVec([xdr.ScVal.scvSymbol("inner")])]),
    ]);
    const capped = formatScValBounded(deep, 2);
    expect(capped.truncated).toBe(true);
    expect(capped.text).toContain("[depth limit reached]");
  });

  it("formats contract IDs compactly and handles null system contract IDs", () => {
    expect(formatContractIdShort(null)).toBe("System / anonymous");
    expect(formatContractIdShort(NORMAL_CONTRACT_ID)).toContain("...");
  });
});
