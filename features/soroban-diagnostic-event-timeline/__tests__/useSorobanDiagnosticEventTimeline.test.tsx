import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useSorobanDiagnosticEventTimeline } from "@/features/soroban-diagnostic-event-timeline/hooks/useSorobanDiagnosticEventTimeline";
import { syntheticSecretSeed } from "@/features/soroban-diagnostic-event-timeline/fixtures/boundary.fixture";
import { normalGetTransactionBundle } from "@/features/soroban-diagnostic-event-timeline/fixtures/normal.fixture";

describe("useSorobanDiagnosticEventTimeline", () => {
  it("filters committed vs diagnostic events, resets, and redacts secret seeds", () => {
    const { result } = renderHook(() => useSorobanDiagnosticEventTimeline());
    expect(result.current.state.status).toBe("idle");

    act(() => {
      result.current.submit({
        bundleText: normalGetTransactionBundle,
        maxDepth: "6",
      });
    });

    expect(result.current.state.status).toBe("success");
    expect(result.current.visibleEvents).toHaveLength(2);

    act(() => {
      result.current.setFilter("committed_contract");
    });
    expect(result.current.visibleEvents).toHaveLength(1);

    act(() => {
      result.current.reset();
    });
    expect(result.current.state.status).toBe("idle");

    act(() => {
      result.current.submit({
        bundleText: syntheticSecretSeed,
        maxDepth: "6",
      });
    });
    expect(result.current.redactions).toBe(1);
    expect(JSON.stringify(result.current.state)).not.toContain(syntheticSecretSeed);
  });
});
