import { describe, expect, it } from "vitest";
import { analyzeDiagnosticEventTimeline } from "@/features/soroban-diagnostic-event-timeline/lib/sorobanDiagnosticEventTimeline";
import { normalGetTransactionBundle } from "@/features/soroban-diagnostic-event-timeline/fixtures/normal.fixture";

describe("analyzeDiagnosticEventTimeline", () => {
  it("returns classified timeline on valid bundle", () => {
    const res = analyzeDiagnosticEventTimeline({
      bundleText: normalGetTransactionBundle,
      maxDepth: 6,
    });
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.value.totalEvents).toBe(2);
  });

  it("maps malformed JSON cleanly", () => {
    const res = analyzeDiagnosticEventTimeline({
      bundleText: "{broken-json",
      maxDepth: 6,
    });
    expect(res).toEqual({ ok: false, code: "malformed_data", detail: undefined });
  });
});
