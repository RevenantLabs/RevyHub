import { describe, expect, it } from "vitest";
import { parseMetadataHistoryInput } from "@/features/metadata-history/schema";
import { runMetadataHistory } from "@/features/metadata-history/lib/metadataHistory";
import { annotatedSampleJson } from "@/features/metadata-history/fixtures/metadataHistory.fixture";
import { ambiguousDuplicateJson } from "@/features/metadata-history/fixtures/adverse.fixture";

function review(raw: string) {
  const parsed = parseMetadataHistoryInput(raw);
  expect(parsed.ok).toBe(true);
  if (!parsed.ok) throw new Error("parse failed");
  const result = runMetadataHistory(parsed.value);
  expect(result.ok).toBe(true);
  if (!result.ok) throw new Error("run failed");
  return result.value;
}

describe("field revisions", () => {
  it("reports a removed icon on the annotated sample", () => {
    const result = review(annotatedSampleJson);
    const removedIcon = result.revisions.find(
      (item) => item.field === "image" && item.fromSnapshotId === "2026-01-01" && item.toSnapshotId === "2026-02-01"
    );
    expect(removedIcon?.kind).toBe("removed");
    expect(removedIcon?.previous).toEqual({
      presence: "present",
      value: "https://example.com/usdc.png"
    });
    expect(removedIcon?.next).toEqual({ presence: "missing", value: null });
  });

  it("reports a restored description on the annotated sample", () => {
    const result = review(annotatedSampleJson);
    const emptied = result.revisions.find(
      (item) => item.field === "desc" && item.fromSnapshotId === "2026-01-01" && item.toSnapshotId === "2026-02-01"
    );
    const restored = result.revisions.find(
      (item) => item.field === "desc" && item.fromSnapshotId === "2026-02-01" && item.toSnapshotId === "2026-03-01"
    );
    expect(emptied?.kind).toBe("emptied");
    expect(emptied?.next).toEqual({ presence: "empty", value: "" });
    expect(restored?.kind).toBe("restored");
    expect(restored?.next).toEqual({ presence: "present", value: "A dollar stablecoin" });
  });

  it("treats an ambiguous duplicate as incomplete evidence and does not pick a row", () => {
    const result = review(ambiguousDuplicateJson);
    expect(result.kind).toBe("incomplete");
    expect(result.incompleteReasons).toContain("ambiguous_duplicate");
    expect(result.snapshots[1]?.match.kind).toBe("ambiguous");
    expect(result.snapshots[1]?.match.declarations).toHaveLength(2);
    const blocked = result.revisions.filter((item) => item.toSnapshotId === "2026-02-01");
    expect(blocked.every((item) => item.kind === "incomparable")).toBe(true);
  });

  it("does not treat declared status as issuer verification", () => {
    const result = review(annotatedSampleJson);
    const status = result.snapshots[0]?.match.declarations[0]?.fields.status;
    expect(status).toEqual({ presence: "present", value: "live" });
    expect(result).not.toHaveProperty("issuerVerified");
    expect(result.snapshots[0]?.match.declarations[0]).not.toHaveProperty("verified");
  });
});
