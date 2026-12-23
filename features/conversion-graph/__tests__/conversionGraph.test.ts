import { describe, expect, it } from "vitest";
import { parseConversionGraphInput } from "@/features/conversion-graph/schema";
import { runConversionGraph } from "@/features/conversion-graph/lib/conversionGraph";
import { sampleForm } from "@/features/conversion-graph/fixtures/conversionGraph.fixture";

describe("runConversionGraph", () => {
  it("returns a connectivity-only graph for the sample", () => {
    const parsed = parseConversionGraphInput(sampleForm);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const result = runConversionGraph(parsed.value);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.edges.length).toBeGreaterThan(0);
    expect(result.value.connectivityOnly).toBe(true);
  });
});
