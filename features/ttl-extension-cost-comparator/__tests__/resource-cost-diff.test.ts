import { Networks } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import { calculateResourceCostDiffs } from "@/features/ttl-extension-cost-comparator/lib/resource-cost-diff";
import { normalizeTtlSimulationBundle } from "@/features/ttl-extension-cost-comparator/lib/ttl-simulation-pair";
import {
  boundaryBaselineBundle,
  boundaryCandidateFailedBundle,
} from "@/features/ttl-extension-cost-comparator/fixtures/boundary.fixture";

describe("resource-cost-diff", () => {
  it("computes BigInt deltas for large fees and marks missing memBytes unavailable", () => {
    const base = normalizeTtlSimulationBundle(
      boundaryBaselineBundle,
      Networks.TESTNET,
      "baseline",
    );
    const cand = normalizeTtlSimulationBundle(
      boundaryCandidateFailedBundle,
      Networks.TESTNET,
      "candidate",
    );

    const diffs = calculateResourceCostDiffs(base, cand);
    const feeRow = diffs.find((d) => d.metricId === "minResourceFeeStroops");
    const memRow = diffs.find((d) => d.metricId === "memBytes");

    expect(feeRow?.available).toBe(true);
    expect(feeRow?.deltaValue).toBe("10000");
    expect(memRow?.available).toBe(false);
    expect(memRow?.deltaValue).toBeNull();
  });
});
