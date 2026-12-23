import { describe, expect, it } from "vitest";
import { compareReturnValues } from "@/features/return-value-diff/lib/returnValueDiff";
import {
  failedCapture,
  i32Capture,
  mapAfterReordered,
  mapBefore,
  missingRetvalCapture,
  u32Capture,
  unsupportedCapture,
  vecBefore,
  vecMissingLast,
  voidCapture
} from "@/features/return-value-diff/fixtures/returnValueDiff.fixture";

describe("return-deltas", () => {
  it("reports an integer type change when the digits match", () => {
    const result = compareReturnValues({ before: i32Capture, after: u32Capture });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.root.status).toBe("type_changed");
    expect(result.value.root.beforeType).toBe("i32");
    expect(result.value.root.afterType).toBe("u32");
    expect(result.value.root.before).toBe("42");
    expect(result.value.root.after).toBe("42");
    expect(result.value.identical).toBe(false);
  });

  it("does not treat reordered map entries as a difference", () => {
    const result = compareReturnValues({ before: mapBefore, after: mapAfterReordered });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.identical).toBe(true);
    expect(result.value.root.status).toBe("unchanged");
    expect(result.value.counts.changed).toBe(0);
    expect(result.value.counts.type_changed).toBe(0);
  });

  it("reports a missing vector element at its positional path", () => {
    const result = compareReturnValues({ before: vecBefore, after: vecMissingLast });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const missing = result.value.root.children.find((child) => child.path === "$[2]");
    expect(missing?.status).toBe("removed");
    expect(missing?.before).toBe("3");
    expect(result.value.counts.removed).toBe(1);
  });

  it("marks an unsupported variant as incomplete evidence", () => {
    const result = compareReturnValues({ before: i32Capture, after: unsupportedCapture });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.incomplete).toBe(true);
    expect(result.value.after.status).toBe("incomplete");
    expect(result.value.root.status).toBe("unknown");
  });

  it("distinguishes a failed simulation from an empty return", () => {
    const result = compareReturnValues({ before: failedCapture, after: voidCapture });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.failedVsEmpty).toBe(true);
    expect(result.value.emptyResult).toBe(false);
    expect(result.value.before.status).toBe("failed");
    expect(result.value.after.status).toBe("empty");
  });

  it("treats two void returns as an empty result", () => {
    const result = compareReturnValues({ before: voidCapture, after: voidCapture });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.emptyResult).toBe(true);
    expect(result.value.identical).toBe(true);
  });

  it("treats a missing retval as incomplete rather than empty", () => {
    const result = compareReturnValues({ before: missingRetvalCapture, after: voidCapture });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.incomplete).toBe(true);
    expect(result.value.before.status).toBe("incomplete");
    expect(result.value.emptyResult).toBe(false);
  });
});
