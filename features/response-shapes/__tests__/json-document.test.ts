import { describe, expect, it } from "vitest";
import { parseJsonDocument } from "@/features/response-shapes/lib/json-document";

describe("parseJsonDocument", () => {
  it("parses objects, arrays and literals", () => {
    const result = parseJsonDocument('{"a":[true,false,null,"x"]}');
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.type).toBe("object");
  });

  it("keeps number tokens as strings", () => {
    const result = parseJsonDocument("9007199254740993");
    expect(result).toEqual({ ok: true, value: { type: "number", raw: "9007199254740993" } });
  });

  it("reports the line of a syntax error", () => {
    const result = parseJsonDocument("{\n  \"a\": ");
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("malformed_json");
    expect(result.detail?.line).toBe(2);
  });

  it("rejects duplicate object keys", () => {
    const result = parseJsonDocument('{"a":1,"a":2}');
    expect(result.ok).toBe(false);
  });
});
