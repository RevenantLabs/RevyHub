export type TtlComparatorErrorCode =
  | "empty_input"
  | "invalid_input"
  | "malformed_data"
  | "unsupported_variant"
  | "too_large";

export interface RawTtlComparatorInput {
  baselineBundle: string;
  candidateBundle: string;
  networkPassphrase: string;
}

export interface ValidatedTtlComparatorInput {
  baselineBundle: string;
  candidateBundle: string;
  networkPassphrase: string;
}

export interface CanonicalFootprintKey {
  canonicalKeyBase64: string;
  access: "readOnly" | "readWrite";
  keyType: string;
  label: string;
}

export interface NormalizedSimulationMetrics {
  side: "baseline" | "candidate";
  extendToLedgers: number;
  simulationFailed: boolean;
  simulationError: string | null;
  minResourceFeeStroops: string | null;
  cpuInsns: string | null;
  memBytes: string | null;
  readBytes: string | null;
  writeBytes: string | null;
  footprintKeys: CanonicalFootprintKey[];
}

export interface MetricDeltaRow {
  metricId:
    | "minResourceFeeStroops"
    | "cpuInsns"
    | "memBytes"
    | "readBytes"
    | "writeBytes";
  label: string;
  unit: string;
  baselineValue: string | null;
  candidateValue: string | null;
  deltaValue: string | null;
  available: boolean;
}

export interface FootprintDiffSummary {
  sharedKeys: CanonicalFootprintKey[];
  addedKeys: CanonicalFootprintKey[];
  missingKeys: CanonicalFootprintKey[];
}

export interface TtlCostComparisonResult {
  networkPassphrase: string;
  baselineTargetLedgers: number;
  candidateTargetLedgers: number;
  identicalTarget: boolean;
  targetDeltaLedgers: number;
  baselineFailed: boolean;
  candidateFailed: boolean;
  metricDiffs: MetricDeltaRow[];
  footprintDiff: FootprintDiffSummary;
  evidenceGaps: string[];
}

export type FootprintFilter = "all" | "added" | "missing" | "shared";
