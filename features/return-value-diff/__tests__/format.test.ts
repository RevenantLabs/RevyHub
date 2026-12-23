import { describe, expect, it } from "vitest";
import {
  fill,
  formatSide,
  formatTypedLabel,
  formatTypedValue,
  statusTone
} from "@/features/return-value-diff/lib/format";

describe("format", () => {
  it("renders typed scalars without dropping the width", () => {
    expect(formatTypedValue({ kind: "i32", value: "42" })).toBe("42");
    expect(formatTypedLabel({ kind: "u32", value: "42" })).toBe("u32 42");
    expect(formatTypedLabel({ kind: "void" })).toBe("void void");
  });

  it("uses an em dash for a missing side", () => {
    expect(formatSide(null)).toBe("—");
    expect(formatSide("")).toBe("(empty)");
  });

  it("fills placeholders and maps delta tones", () => {
    expect(fill("line {line}", { line: 4 })).toBe("line 4");
    expect(statusTone("type_changed")).toBe("warning");
    expect(statusTone("removed")).toBe("danger");
  });
});
