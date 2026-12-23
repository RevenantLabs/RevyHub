import { describe, expect, it } from "vitest";
import { compareReturnValues, normalizeCapture } from "@/features/return-value-diff/lib/returnValueDiff";
import {
  i32Capture,
  i32Xdr,
  rpcSuccess,
  sampleAfter,
  sampleBefore,
  u32Capture
} from "@/features/return-value-diff/fixtures/returnValueDiff.fixture";
import {
  malformedJson,
  outOfRangeI32
} from "@/features/return-value-diff/fixtures/boundary.fixture";

describe("compareReturnValues", () => {
  it("accepts the annotated sample and reports the expected type change", () => {
    const result = compareReturnValues({ before: sampleBefore, after: sampleAfter });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.root.status).toBe("type_changed");
  });

  it("decodes a bare XDR retval and an RPC results capture", () => {
    const xdrSide = normalizeCapture(i32Xdr, "before");
    expect(xdrSide.ok && xdrSide.value.value).toEqual({ kind: "i32", value: "42" });
    const rpc = normalizeCapture(rpcSuccess, "after");
    expect(rpc.ok && rpc.value.status).toBe("value");
  });

  it("reports invalid JSON with a line reference", () => {
    const result = compareReturnValues({ before: malformedJson, after: u32Capture });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("invalid_json");
    expect(result.detail?.field).toBe("before");
    expect(result.detail?.line).toBeGreaterThan(0);
  });

  it("rejects an integer outside its width", () => {
    const result = compareReturnValues({ before: outOfRangeI32, after: i32Capture });
    expect(result).toMatchObject({ ok: false, code: "out_of_range", detail: { field: "before" } });
  });
});
