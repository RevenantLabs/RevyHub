import { describe, expect, it } from "vitest";
import {
  formatIssue,
  formatStroops,
  formatXlmFromStroops
} from "@/features/fee-payer-statement/lib/format";
import { copy } from "@/features/fee-payer-statement/copy";

describe("format helpers", () => {
  it("groups stroops without using Number", () => {
    expect(formatStroops("9007199254740993")).toBe("9,007,199,254,740,993 stroops");
  });

  it("renders an exact XLM amount from stroops", () => {
    expect(formatXlmFromStroops("200")).toBe("0.00002 XLM");
    expect(formatXlmFromStroops("10000000")).toBe("1 XLM");
  });

  it("includes a row and field reference on a validation issue", () => {
    expect(formatIssue({ row: 3, field: "fee_charged", code: "invalid_fee_charged" })).toContain(
      copy.rowFieldReference(3, "fee_charged")
    );
  });
});
