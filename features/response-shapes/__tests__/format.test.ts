import { describe, expect, it } from "vitest";
import {
  fill,
  findingTone,
  formatErrorReference,
  formatExactNumber,
  formatPresence,
  formatSampleList,
  formatTypes
} from "@/features/response-shapes/lib/format";

describe("format helpers", () => {
  it("joins types and presence without rounding", () => {
    expect(formatTypes(["null", "string"])).toBe("null | string");
    expect(formatTypes([])).toBe("—");
    expect(formatPresence(1, 2)).toBe("1/2");
    expect(formatSampleList(["a", "b"])).toBe("a, b");
  });

  it("normalises integer tokens through BigInt", () => {
    expect(formatExactNumber("9007199254740993")).toBe("9007199254740993");
    expect(formatExactNumber("-12")).toBe("-12");
    expect(formatExactNumber("1.50")).toBe("1.50");
  });

  it("builds a field reference from side, row and field", () => {
    expect(formatErrorReference({ side: "baseline", row: 2, field: "body" })).toBe(
      "baseline · row 2 · body"
    );
  });

  it("fills copy placeholders and maps finding tones", () => {
    expect(fill("Sample {id}", { id: "row-1" })).toBe("Sample row-1");
    expect(findingTone("type_changing")).toBe("danger");
  });
});
