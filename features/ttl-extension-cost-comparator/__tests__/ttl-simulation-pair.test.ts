import { Networks } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import {
  diffFootprintKeys,
  normalizeTtlSimulationBundle,
} from "@/features/ttl-extension-cost-comparator/lib/ttl-simulation-pair";
import {
  boundaryCandidateFailedBundle,
  nonExtendTtlBundle,
} from "@/features/ttl-extension-cost-comparator/fixtures/boundary.fixture";
import {
  normalBaselineBundle,
  normalCandidateBundle,
} from "@/features/ttl-extension-cost-comparator/fixtures/normal.fixture";

describe("ttl-simulation-pair", () => {
  it("extracts extendTo ledgers and canonical footprint keys", () => {
    const base = normalizeTtlSimulationBundle(
      normalBaselineBundle,
      Networks.TESTNET,
      "baseline",
    );
    const cand = normalizeTtlSimulationBundle(
      normalCandidateBundle,
      Networks.TESTNET,
      "candidate",
    );
    expect(base.extendToLedgers).toBe(50_000);
    expect(cand.extendToLedgers).toBe(100_000);

    const fpDiff = diffFootprintKeys(base.footprintKeys, cand.footprintKeys);
    expect(fpDiff.sharedKeys).toHaveLength(1);
    expect(fpDiff.addedKeys).toHaveLength(0);
    expect(fpDiff.missingKeys).toHaveLength(0);
  });

  it("identifies added footprint keys and failed simulation state", () => {
    const base = normalizeTtlSimulationBundle(
      normalBaselineBundle,
      Networks.TESTNET,
      "baseline",
    );
    const failed = normalizeTtlSimulationBundle(
      boundaryCandidateFailedBundle,
      Networks.TESTNET,
      "candidate",
    );
    expect(failed.simulationFailed).toBe(true);
    const fpDiff = diffFootprintKeys(base.footprintKeys, failed.footprintKeys);
    expect(fpDiff.addedKeys).toHaveLength(1);
    expect(fpDiff.addedKeys[0]?.keyType).toBe("contractCode");
  });

  it("rejects envelopes without an extendFootprintTtl operation", () => {
    expect(() =>
      normalizeTtlSimulationBundle(
        nonExtendTtlBundle,
        Networks.TESTNET,
        "baseline",
      ),
    ).toThrow(/extendFootprintTtl/);
  });
});
