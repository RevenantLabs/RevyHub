import { describe, expect, it } from "vitest";
import {
  formatMetricValue,
  formatSignedMetricDelta,
  formatStroopsToXlmLabel,
} from "@/features/ttl-extension-cost-comparator/lib/format";

describe("ttl-extension-cost-comparator format", () => {
  it("formats huge integer fees cleanly via BigInt without losing precision", () => {
    expect(formatStroopsToXlmLabel("90071992547409931")).toBe(
      "9007199254.7409931 XLM",
    );
    expect(formatMetricValue("90071992547409931", "stroops")).toContain(
      "90071992547409931 stroops",
    );
    expect(formatSignedMetricDelta("10000", "stroops")).toContain("+10000 stroops");
    expect(formatMetricValue(null, "bytes")).toBe("Unavailable");
    expect(formatSignedMetricDelta(null, "bytes")).toBe("Unavailable");
  });
});
