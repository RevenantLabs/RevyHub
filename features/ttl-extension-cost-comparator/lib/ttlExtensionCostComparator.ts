import { err, ok, type Result } from "@/core/result/result";
import { calculateResourceCostDiffs } from "@/features/ttl-extension-cost-comparator/lib/resource-cost-diff";
import {
  diffFootprintKeys,
  normalizeTtlSimulationBundle,
} from "@/features/ttl-extension-cost-comparator/lib/ttl-simulation-pair";
import { mapTtlComparatorError } from "@/features/ttl-extension-cost-comparator/lib/ttlExtensionCostComparator.errors";
import type {
  TtlComparatorErrorCode,
  TtlCostComparisonResult,
  ValidatedTtlComparatorInput,
} from "@/features/ttl-extension-cost-comparator/types";

export function compareTtlSimulationCosts(
  input: ValidatedTtlComparatorInput,
): Result<TtlCostComparisonResult, TtlComparatorErrorCode> {
  try {
    const baseline = normalizeTtlSimulationBundle(
      input.baselineBundle,
      input.networkPassphrase,
      "baseline",
    );
    const candidate = normalizeTtlSimulationBundle(
      input.candidateBundle,
      input.networkPassphrase,
      "candidate",
    );

    const metricDiffs = calculateResourceCostDiffs(baseline, candidate);
    const footprintDiff = diffFootprintKeys(
      baseline.footprintKeys,
      candidate.footprintKeys,
    );

    const evidenceGaps: string[] = [];
    if (baseline.simulationFailed) {
      evidenceGaps.push(
        `Baseline simulation failed: ${baseline.simulationError ?? "unknown error"}`,
      );
    }
    if (candidate.simulationFailed) {
      evidenceGaps.push(
        `Candidate simulation failed: ${candidate.simulationError ?? "unknown error"}`,
      );
    }
    const unavailableMetrics = metricDiffs.filter((m) => !m.available);
    if (unavailableMetrics.length > 0) {
      evidenceGaps.push(
        `Unavailable metric delta(s): ${unavailableMetrics.map((m) => m.label).join(", ")}.`,
      );
    }

    return ok({
      networkPassphrase: input.networkPassphrase,
      baselineTargetLedgers: baseline.extendToLedgers,
      candidateTargetLedgers: candidate.extendToLedgers,
      identicalTarget: baseline.extendToLedgers === candidate.extendToLedgers,
      targetDeltaLedgers: candidate.extendToLedgers - baseline.extendToLedgers,
      baselineFailed: baseline.simulationFailed,
      candidateFailed: candidate.simulationFailed,
      metricDiffs,
      footprintDiff,
      evidenceGaps,
    });
  } catch (error) {
    return err(mapTtlComparatorError(error));
  }
}
