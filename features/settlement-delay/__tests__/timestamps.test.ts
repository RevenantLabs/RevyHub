import { describe, expect, it } from "vitest";
import { delayMs, parseTimestampMs } from "@/features/settlement-delay/lib/timestamps";

describe("parseTimestampMs", () => {
  it("keeps an integer millisecond string exact", () => {
    const stamp = "9007199254740993";
    expect(parseTimestampMs(stamp)).toEqual({ ok: true, value: stamp });
  });

  it("converts ISO-8601 with a zone to milliseconds", () => {
    const result = parseTimestampMs("2026-01-01T00:00:01.000Z");
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toBe(String(Date.parse("2026-01-01T00:00:01.000Z")));
  });

  it("rejects a zoneless ISO timestamp", () => {
    expect(parseTimestampMs("2026-01-01T00:00:00")).toEqual({
      ok: false,
      code: "invalid_timestamp"
    });
  });

  it("rejects a JSON number", () => {
    expect(parseTimestampMs(1000)).toEqual({ ok: false, code: "invalid_timestamp" });
  });
});

describe("delayMs", () => {
  it("subtracts without floating point", () => {
    expect(delayMs("1500", "1000")).toBe("500");
    expect(delayMs("7000", "8000")).toBe("-1000");
  });
});
