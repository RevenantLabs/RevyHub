import { describe, expect, it } from "vitest";
import {
  fromStroops,
  remainingCapacity,
  toStroops,
  validateAmountString
} from "@/features/recipient-readiness/lib/amounts";

describe("amounts", () => {
  it("round-trips seven-decimal strings through stroops", () => {
    expect(fromStroops(toStroops("10.0000001"))).toBe("10.0000001");
    expect(toStroops("0.0000001")).toBe(1n);
  });

  it("rejects JSON numbers and extra decimal places", () => {
    expect(validateAmountString(1.5, { allowZero: false })).toBe("invalid_amount");
    expect(validateAmountString("1.12345678", { allowZero: false })).toBe("invalid_amount");
  });

  it("accounts for buying liabilities in remaining capacity", () => {
    expect(remainingCapacity(toStroops("10"), toStroops("2"), toStroops("1"))).toBe(
      toStroops("7")
    );
  });

  it("floors an inconsistent snapshot at zero remaining", () => {
    expect(remainingCapacity(toStroops("1"), toStroops("2"), 0n)).toBe(0n);
  });
});
