import { describe, expect, it } from "vitest";
import {
  canonicalTyped,
  decodeScValJson,
  decodeScValXdr,
  type DecodeContext
} from "@/features/return-value-diff/lib/typed-values";
import {
  accountId,
  i32Xdr,
  u32Xdr
} from "@/features/return-value-diff/fixtures/returnValueDiff.fixture";
import { nestedTooDeep } from "@/features/return-value-diff/fixtures/boundary.fixture";

function ctx(): DecodeContext {
  return { field: "before", exclusions: [] };
}

describe("typed-values", () => {
  it("preserves i32 and u32 as distinct kinds with the same digits", () => {
    const signed = decodeScValJson({ scvI32: "42" }, ctx());
    const unsigned = decodeScValJson({ scvU32: "42" }, ctx());
    expect(signed.ok && signed.value).toEqual({ kind: "i32", value: "42" });
    expect(unsigned.ok && unsigned.value).toEqual({ kind: "u32", value: "42" });
    expect(signed.ok && unsigned.ok && canonicalTyped(signed.value)).not.toBe(
      unsigned.ok ? canonicalTyped(unsigned.value) : ""
    );
  });

  it("decodes XDR while keeping signedness and width", () => {
    const signed = decodeScValXdr(i32Xdr, ctx());
    const unsigned = decodeScValXdr(u32Xdr, ctx());
    expect(signed.ok && signed.value).toEqual({ kind: "i32", value: "42" });
    expect(unsigned.ok && unsigned.value).toEqual({ kind: "u32", value: "42" });
  });

  it("keeps nested collection paths and map entry identity", () => {
    const decoded = decodeScValJson(
      {
        scvMap: [
          { key: { scvSymbol: "items" }, val: { scvVec: [{ scvU32: 1 }, { scvI32: "-2" }] } }
        ]
      },
      ctx()
    );
    expect(decoded.ok).toBe(true);
    if (!decoded.ok) return;
    expect(decoded.value.kind).toBe("map");
    if (decoded.value.kind !== "map") return;
    expect(decoded.value.entries[0].value).toEqual({
      kind: "vec",
      items: [
        { kind: "u32", value: "1" },
        { kind: "i32", value: "-2" }
      ]
    });
  });

  it("records an unsupported variant as an exclusion", () => {
    const context = ctx();
    const decoded = decodeScValJson({ scvLedgerKeyContractInstance: null }, context);
    expect(decoded.ok && decoded.value).toEqual({
      kind: "unsupported",
      typeName: "scvLedgerKeyContractInstance"
    });
    expect(context.exclusions[0]?.reason).toBe("unsupported_variant");
  });

  it("refuses nesting past the depth bound", () => {
    const document = JSON.parse(nestedTooDeep) as { retval: unknown };
    const decoded = decodeScValJson(document.retval, ctx());
    expect(decoded).toMatchObject({ ok: false, code: "too_deep" });
  });

  it("keeps a u64 above MAX_SAFE_INTEGER as a decimal string", () => {
    const decoded = decodeScValJson({ scvU64: "18446744073709551615" }, ctx());
    expect(decoded.ok && decoded.value).toEqual({ kind: "u64", value: "18446744073709551615" });
  });

  it("accepts a contract or account address and rejects a malformed one", () => {
    const good = decodeScValJson({ scvAddress: accountId }, ctx());
    expect(good.ok && good.value).toEqual({ kind: "address", value: accountId });
    const bad = decodeScValJson({ scvAddress: "not-an-address" }, ctx());
    expect(bad).toMatchObject({ ok: false, code: "invalid_scval" });
  });
});
