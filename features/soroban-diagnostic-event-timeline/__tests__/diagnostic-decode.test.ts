import { describe, expect, it } from "vitest";
import { decodeDiagnosticBundle } from "@/features/soroban-diagnostic-event-timeline/lib/diagnostic-decode";
import { boundaryMixedSimulationBundle } from "@/features/soroban-diagnostic-event-timeline/fixtures/boundary.fixture";
import {
  NORMAL_CONTRACT_ID,
  normalGetTransactionBundle,
} from "@/features/soroban-diagnostic-event-timeline/fixtures/normal.fixture";

describe("diagnostic-decode", () => {
  it("decodes committed transaction diagnosticEventsXdr bundles in exact order", () => {
    const decoded = decodeDiagnosticBundle(normalGetTransactionBundle, 6);
    expect(decoded.sourceKind).toBe("transaction_result");
    expect(decoded.items).toHaveLength(2);
    expect(decoded.items[0]?.eventType).toBe("diagnostic");
    expect(decoded.items[1]?.eventType).toBe("contract");
    expect(decoded.items[1]?.contractId).toBe(NORMAL_CONTRACT_ID);
    expect(decoded.items[1]?.dataFormatted).toBe("50000000");
  });

  it("handles mixed bundles with failed calls, depth truncation, and inline malformed events", () => {
    const decoded = decodeDiagnosticBundle(boundaryMixedSimulationBundle, 3);
    expect(decoded.sourceKind).toBe("simulation_response");
    expect(decoded.items[0]?.inSuccessfulContractCall).toBe(false);
    expect(decoded.items[0]?.dataFormatted).toContain("error(");
    expect(decoded.items[1]?.depthTruncated).toBe(true);
    expect(decoded.items[2]?.status).toBe("malformed");
  });

  it("throws when all entries are malformed", () => {
    expect(() =>
      decodeDiagnosticBundle(JSON.stringify(["not-valid-xdr"]), 6),
    ).toThrow();
  });
});
