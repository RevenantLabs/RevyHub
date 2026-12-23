import { describe, expect, it } from "vitest";
import { parseConversionGraphInput } from "@/features/conversion-graph/schema";
import {
  invalidJson,
  malformedVenueJson,
  sampleForm,
  secretSeed
} from "@/features/conversion-graph/fixtures/conversionGraph.fixture";
import { MAX_SNAPSHOT_CHARS } from "@/features/conversion-graph/lib/limits";

describe("parseConversionGraphInput", () => {
  it("rejects an empty snapshot", () => {
    const result = parseConversionGraphInput({ ...sampleForm, snapshot: "  " });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.code).toBe("empty_snapshot");
  });

  it("rejects invalid JSON", () => {
    const result = parseConversionGraphInput({ ...sampleForm, snapshot: invalidJson });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.code).toBe("invalid_json");
  });

  it("rejects a hop limit outside 1-6", () => {
    const result = parseConversionGraphInput({ ...sampleForm, hopLimit: "9" });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe("invalid_hop_limit");
      expect(result.detail?.field).toBe("hopLimit");
    }
  });

  it("rejects secret seeds without echoing them", () => {
    const result = parseConversionGraphInput({ ...sampleForm, snapshot: secretSeed });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe("secret_key");
      expect(JSON.stringify(result)).not.toContain(secretSeed);
    }
  });

  it("bounds snapshot length before parsing", () => {
    const result = parseConversionGraphInput({
      ...sampleForm,
      snapshot: "x".repeat(MAX_SNAPSHOT_CHARS + 1)
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.code).toBe("input_too_large");
  });

  it("accepts the annotated sample", () => {
    const result = parseConversionGraphInput(sampleForm);
    expect(result.ok).toBe(true);
  });

  it("still parses JSON that later fails venue identity", () => {
    const result = parseConversionGraphInput({ ...sampleForm, snapshot: malformedVenueJson });
    expect(result.ok).toBe(true);
  });
});
