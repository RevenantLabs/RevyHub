import { describe, expect, it } from "vitest";
import {
  formatFieldValue,
  formatIssue,
  formatRevisionKind,
  formatSummary
} from "@/features/metadata-history/lib/format";

describe("format helpers", () => {
  it("keeps missing and empty strings distinct", () => {
    expect(formatFieldValue({ presence: "missing", value: null })).toBe("missing");
    expect(formatFieldValue({ presence: "empty", value: "" })).toBe('""');
  });

  it("labels a restored revision", () => {
    expect(formatRevisionKind("restored")).toBe("Restored");
  });

  it("includes row and field references", () => {
    expect(formatIssue({ code: "malformed_toml", path: "exports[0].toml", line: 3, field: "issuer" })).toBe(
      "exports[0].toml · line 3 · field issuer"
    );
  });

  it("trims a summary", () => {
    expect(formatSummary(" example ")).toBe("example");
  });
});
