import { describe, expect, it } from "vitest";
import { copy } from "@/features/recipient-readiness/copy";
import {
  describeError,
  formatAmount,
  formatIssue,
  formatKind
} from "@/features/recipient-readiness/lib/format";

describe("format", () => {
  it("groups thousands without using Number", () => {
    expect(formatAmount("1000.5000000")).toBe("1,000.5");
  });

  it("distinguishes empty, complete and incomplete kinds", () => {
    expect(formatKind("empty")).toBe(copy.kindEmpty);
    expect(formatKind("complete")).toBe(copy.kindComplete);
    expect(formatKind("incomplete_evidence")).toBe(copy.kindIncomplete);
  });

  it("includes row and field references on a validation issue", () => {
    const text = formatIssue({
      code: "invalid_amount",
      field: "payments[0].amount",
      row: 1
    });
    expect(text).toContain(copy.issueRow(1));
    expect(text).toContain("payments[0].amount");
  });

  it("appends issues to the error description", () => {
    const text = describeError("invalid_amount", [
      { code: "invalid_amount", field: "payments[1].amount", row: 2 }
    ]);
    expect(text).toContain(copy.issueRow(2));
  });
});
