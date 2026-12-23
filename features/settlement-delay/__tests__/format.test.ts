import { describe, expect, it } from "vitest";
import { copy } from "@/features/settlement-delay/copy";
import {
  describeError,
  formatDelayMs,
  formatExclusions,
  formatJoinStatus,
  formatSource
} from "@/features/settlement-delay/lib/format";

describe("format helpers", () => {
  it("formats a valid delay in milliseconds", () => {
    expect(formatDelayMs("1500", true)).toBe("1500 ms");
  });

  it("marks an invalid duration without dropping the signed value", () => {
    expect(formatDelayMs("-1000", false)).toContain("-1000 ms");
    expect(formatDelayMs("-1000", false)).toContain(copy.delayExcluded);
  });

  it("names each join status", () => {
    expect(formatJoinStatus("confirmed")).toBe(copy.statusConfirmed);
    expect(formatJoinStatus("missing_confirmation")).toBe(copy.statusMissing);
    expect(formatJoinStatus("orphan_confirmation")).toBe(copy.statusOrphan);
  });

  it("names the source of a report", () => {
    expect(formatSource({ kind: "text" })).toBe(copy.sourcePasted);
    expect(formatSource({ kind: "sample" })).toBe(copy.sourceSample);
    expect(formatSource({ kind: "file", name: "batch.json" })).toBe(copy.sourceFile("batch.json"));
  });

  it("includes row and field references in validation errors", () => {
    const text = describeError("invalid_records", [
      { collection: "submissions", index: 2, field: "hash", code: "invalid_hash" }
    ]);
    expect(text).toContain("submissions row 2, field hash");
  });

  it("describes a duplicate confirmation exclusion", () => {
    expect(
      formatExclusions([{ reason: "duplicate_confirmation", collection: "confirmations", index: 2 }])
    ).toContain("confirmations row 2");
  });
});
