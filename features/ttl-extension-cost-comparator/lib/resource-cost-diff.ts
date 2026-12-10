import type {
  MetricDeltaRow,
  NormalizedSimulationMetrics,
} from "@/features/ttl-extension-cost-comparator/types";

function buildDeltaRow(params: {
  metricId: MetricDeltaRow["metricId"];
  label: string;
  unit: string;
  baselineValue: string | null;
  candidateValue: string | null;
}): MetricDeltaRow {
  const { metricId, label, unit, baselineValue, candidateValue } = params;
  if (baselineValue === null || candidateValue === null) {
    return {
      metricId,
      label,
      unit,
      baselineValue,
      candidateValue,
      deltaValue: null,
      available: false,
    };
  }

  const delta = BigInt(candidateValue) - BigInt(baselineValue);
  return {
    metricId,
    label,
    unit,
    baselineValue,
    candidateValue,
    deltaValue: delta.toString(),
    available: true,
  };
}

/**
 * Compute exact BigInt differences across reported simulation metrics while
 * keeping missing values explicitly unavailable.
 */
export function calculateResourceCostDiffs(
  baseline: NormalizedSimulationMetrics,
  candidate: NormalizedSimulationMetrics,
): MetricDeltaRow[] {
  return [
    buildDeltaRow({
      metricId: "minResourceFeeStroops",
      label: "Minimum resource fee",
      unit: "stroops",
      baselineValue: baseline.minResourceFeeStroops,
      candidateValue: candidate.minResourceFeeStroops,
    }),
    buildDeltaRow({
      metricId: "cpuInsns",
      label: "CPU instructions",
      unit: "insns",
      baselineValue: baseline.cpuInsns,
      candidateValue: candidate.cpuInsns,
    }),
    buildDeltaRow({
      metricId: "memBytes",
      label: "Memory cost",
      unit: "bytes",
      baselineValue: baseline.memBytes,
      candidateValue: candidate.memBytes,
    }),
    buildDeltaRow({
      metricId: "readBytes",
      label: "Ledger read bytes",
      unit: "bytes",
      baselineValue: baseline.readBytes,
      candidateValue: candidate.readBytes,
    }),
    buildDeltaRow({
      metricId: "writeBytes",
      label: "Ledger write bytes",
      unit: "bytes",
      baselineValue: baseline.writeBytes,
      candidateValue: candidate.writeBytes,
    }),
  ];
}
