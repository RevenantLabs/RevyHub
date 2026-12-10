import { describe, expect, it } from "vitest";
import { decodeDiagnosticBundle } from "@/features/soroban-diagnostic-event-timeline/lib/diagnostic-decode";
import { classifyDiagnosticTimeline } from "@/features/soroban-diagnostic-event-timeline/lib/timeline-classification";
import { boundaryMixedSimulationBundle } from "@/features/soroban-diagnostic-event-timeline/fixtures/boundary.fixture";
import { normalGetTransactionBundle } from "@/features/soroban-diagnostic-event-timeline/fixtures/normal.fixture";

describe("timeline-classification", () => {
  it("distinguishes committed contract events from diagnostic events and simulation evidence", () => {
    const txSummary = classifyDiagnosticTimeline(
      decodeDiagnosticBundle(normalGetTransactionBundle, 6),
    );
    expect(txSummary.committedContractCount).toBe(1);
    expect(txSummary.diagnosticCount).toBe(1);
    expect(txSummary.provenanceNote).toContain("committed contract events");

    const simSummary = classifyDiagnosticTimeline(
      decodeDiagnosticBundle(boundaryMixedSimulationBundle, 3),
    );
    expect(simSummary.committedContractCount).toBe(0);
    expect(simSummary.failedCallCount).toBe(1);
    expect(simSummary.malformedCount).toBe(1);
    expect(simSummary.depthTruncatedCount).toBe(1);
    expect(simSummary.provenanceNote).toContain("Simulation evidence only");
  });
});
