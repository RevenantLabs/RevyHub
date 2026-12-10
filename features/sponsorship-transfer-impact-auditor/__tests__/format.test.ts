import { describe, expect, it } from "vitest";
import {
  formatAccountShort,
  formatSignedReserveUnits,
  formatSignedStroopsToXlm,
  formatStroopsToXlm,
} from "@/features/sponsorship-transfer-impact-auditor/lib/format";
import { NORMAL_OWNER_ACCOUNT } from "@/features/sponsorship-transfer-impact-auditor/fixtures/normal.fixture";

describe("format helpers", () => {
  it("formats large stroop values cleanly via BigInt without float loss", () => {
    expect(formatStroopsToXlm("5000000")).toBe("0.5");
    expect(formatStroopsToXlm("90071992547409931")).toBe("9007199254.7409931");
    expect(formatSignedStroopsToXlm("-15000000")).toBe("-1.5 XLM");
    expect(formatSignedStroopsToXlm("25000000")).toBe("+2.5 XLM");
  });

  it("formats signed reserve units and shortens canonical G-accounts", () => {
    expect(formatSignedReserveUnits(2)).toBe("+2");
    expect(formatSignedReserveUnits(-1)).toBe("-1");
    const shortened = formatAccountShort(NORMAL_OWNER_ACCOUNT);
    expect(shortened).toContain("...");
    expect(shortened.startsWith(NORMAL_OWNER_ACCOUNT.slice(0, 6))).toBe(true);
  });
});
