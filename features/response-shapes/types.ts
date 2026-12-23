/** Which of the two response sets a sample or finding belongs to. */
export type ComparisonSide = "baseline" | "candidate";

/**
 * Failures that stop a comparison from being produced.
 *
 * Shape differences inside well-formed samples are never errors: they become
 * review findings on a successful report.
 */
export type ResponseShapesErrorCode =
  | "empty_input"
  | "secret_key"
  | "input_too_large"
  | "malformed_json"
  | "invalid_shape"
  | "too_many_samples"
  | "too_deep"
  | "too_many_nodes"
  | "invalid_sample"
  | "duplicate_id";

/** Points a validation failure at a field, a 1-based sample row, or both. */
export interface ResponseShapesErrorDetail {
  field?: string;
  row?: number;
  side?: ComparisonSide;
}

export const JSON_TYPES = ["null", "boolean", "number", "string", "array", "object"] as const;
export type JsonType = (typeof JSON_TYPES)[number];

/**
 * A JSON value that keeps number tokens exact.
 *
 * Integers and decimals are stored as the original token string so a ledger
 * sequence larger than `Number.MAX_SAFE_INTEGER` is never rounded.
 */
export type JsonNode =
  | { type: "null" }
  | { type: "boolean"; value: boolean }
  | { type: "number"; raw: string }
  | { type: "string"; value: string }
  | { type: "array"; items: JsonNode[] }
  | { type: "object"; entries: { key: string; value: JsonNode }[] };

/** One Horizon response body after identity fields have been checked. */
export interface NormalizedSample {
  id: string;
  endpoint: string;
  /** 1-based row in that side's sample array. */
  row: number;
  side: ComparisonSide;
  body: JsonNode;
}

export interface ParsedBundle {
  /** Optional network identity, kept exactly as pasted. */
  network: string | null;
  baseline: NormalizedSample[];
  candidate: NormalizedSample[];
}

export interface RawResponseShapesInput {
  bundle: string;
}

/** One field path observed across the samples of a single endpoint. */
export interface FieldObservation {
  path: string;
  types: JsonType[];
  /** How many samples on this endpoint contained the path at least once. */
  presentCount: number;
  /** How many of those samples observed JSON `null` at this path. */
  nullCount: number;
  sampleIds: string[];
}

export interface EndpointShape {
  endpoint: string;
  side: ComparisonSide;
  sampleCount: number;
  sampleIds: string[];
  fields: FieldObservation[];
  /** Array paths that were empty in at least one sample. */
  emptyArrayPaths: string[];
  /** Paths whose observed types include more than one JSON type. */
  mixedTypePaths: string[];
}

export interface SamplingExclusion {
  side: ComparisonSide;
  sampleId: string;
  row: number;
  reason: "empty_array" | "mixed_element_types";
  path: string;
}

export interface SamplingReport {
  network: string | null;
  baseline: EndpointShape[];
  candidate: EndpointShape[];
  exclusions: SamplingExclusion[];
}

export type FindingKind = "newly_observed" | "absent" | "nullable" | "type_changing";

/**
 * A sampled difference for review.
 *
 * `review` is the only classification this tool uses. A sampled difference is
 * never labelled a guaranteed breaking change.
 */
export interface ShapeFinding {
  kind: FindingKind;
  endpoint: string;
  path: string;
  baselineTypes: JsonType[];
  candidateTypes: JsonType[];
  baselinePresent: number;
  candidatePresent: number;
  baselineSamples: string[];
  candidateSamples: string[];
  /** Always `review`: sampling cannot prove a breaking change. */
  classification: "review";
}

export type IncompleteReason =
  | "endpoint_only_on_one_side"
  | "empty_array"
  | "thin_sample"
  | "mixed_element_types";

export interface IncompleteEvidence {
  endpoint: string;
  reason: IncompleteReason;
  path?: string;
  side?: ComparisonSide;
  sampleIds: string[];
}

export interface ComparisonReport {
  network: string | null;
  sampling: SamplingReport;
  findings: ShapeFinding[];
  incomplete: IncompleteEvidence[];
  /** True when both sides decoded and every shared endpoint had comparable fields. */
  evidenceComplete: boolean;
  /** True when comparison produced no findings and evidence is complete. */
  emptyResult: boolean;
  counts: Record<FindingKind, number>;
}

export interface ExpectedFinding {
  kind: FindingKind;
  endpoint: string;
  path: string;
}
