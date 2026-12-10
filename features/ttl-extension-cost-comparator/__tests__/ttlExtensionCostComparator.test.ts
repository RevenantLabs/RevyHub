import { Networks } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import { compareTtlSimulationCosts } from "@/features/ttl-extension-cost-comparator/lib/ttlExtensionCostComparator";
import {
  boundaryBaselineBundle,
  boundaryCandidateFailedBundle,
  nonExtendTtlBundle,
} from "@/features/ttl-extension-cost-comparator/fixtures/boundary.fixture";
import {
  normalBaselineBundle,
  normalCandidateBundle,
} from "@/features/ttl-extension-cost-comparator/fixtures/normal.fixture";

describe("compareTtlSimulationCosts", () => {
  it("compares compatible TTL extension runs accurately", () => {
    const res = compareTtlSimulationCosts({
      baselineBundle: normalBaselineBundle,
      candidateBundle: normalCandidateBundle,
      networkPassphrase: Networks.TESTNET,
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.targetDeltaLedgers).toBe(50_000);
      expect(res.value.identicalTarget).toBe(false);
    }
  });

  it("handles identical targets with failed candidate and unavailable metrics", () => {
    const res = compareTtlSimulationCosts({
      baselineBundle: boundaryBaselineBundle,
      candidateBundle: boundaryCandidateFailedBundle,
      networkPassphrase: Networks.TESTNET,
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.identicalTarget).toBe(true);
      expect(res.value.candidateFailed).toBe(true);
      expect(res.value.evidenceGaps.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("returns unsupported_variant for non-TTL envelopes", () => {
    const res = compareTtlSimulationCosts({
      baselineBundle: nonExtendTtlBundle,
      candidateBundle: normalCandidateBundle,
      networkPassphrase: Networks.TESTNET,
    });
    expect(res).toEqual({
      ok: false,
      code: "unsupported_variant",
      detail: undefined,
    });
  });
});
