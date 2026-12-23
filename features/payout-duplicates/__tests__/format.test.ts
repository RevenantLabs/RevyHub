import { describe, expect, it } from "vitest";
import {
  formatChangedFields,
  formatIssuer,
  formatMemoType,
  formatNetwork,
  formatOverlapStatus,
  formatSource
} from "@/features/payout-duplicates/lib/format";
import { copy } from "@/features/payout-duplicates/copy";

describe("format helpers", () => {
  it("names native issuers and overlap kinds from copy", () => {
    expect(formatIssuer(null)).toBe(copy.nativeIssuer);
    expect(formatMemoType("id")).toBe("id");
    expect(formatNetwork("public")).toBe("public");
    expect(formatNetwork(null)).toBe(copy.networkAbsent);
    expect(formatOverlapStatus("reference_conflict")).toBe(copy.overlapNames.reference_conflict);
  });

  it("keeps batch and row references in source labels", () => {
    expect(
      formatSource({
        batchRole: "next",
        batchId: "payroll-week-2",
        rowRef: "4",
        path: "next.rows[3]",
        index: 3
      })
    ).toContain("payroll-week-2");
    expect(formatChangedFields(["amount"])).toBe("amount");
    expect(formatChangedFields([])).toBe(copy.noChangedFields);
  });
});
