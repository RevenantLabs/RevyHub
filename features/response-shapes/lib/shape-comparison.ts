import { findEndpointShape } from "@/features/response-shapes/lib/shape-sampling";
import type {
  ComparisonReport,
  EndpointShape,
  FieldObservation,
  FindingKind,
  IncompleteEvidence,
  JsonType,
  SamplingReport,
  ShapeFinding
} from "@/features/response-shapes/types";

function fieldMap(shape: EndpointShape | undefined): Map<string, FieldObservation> {
  return new Map((shape?.fields ?? []).map((field) => [field.path, field]));
}

function nonNullTypes(types: JsonType[]): JsonType[] {
  return types.filter((type) => type !== "null");
}

function sameTypes(left: JsonType[], right: JsonType[]): boolean {
  if (left.length !== right.length) return false;
  return left.every((type, index) => type === right[index]);
}

function finding(
  kind: FindingKind,
  endpoint: string,
  path: string,
  baseline: FieldObservation | undefined,
  candidate: FieldObservation | undefined
): ShapeFinding {
  return {
    kind,
    endpoint,
    path,
    baselineTypes: baseline?.types ?? [],
    candidateTypes: candidate?.types ?? [],
    baselinePresent: baseline?.presentCount ?? 0,
    candidatePresent: candidate?.presentCount ?? 0,
    baselineSamples: baseline?.sampleIds ?? [],
    candidateSamples: candidate?.sampleIds ?? [],
    classification: "review"
  };
}

function compareEndpoint(
  endpoint: string,
  baseline: EndpointShape,
  candidate: EndpointShape
): { findings: ShapeFinding[]; incomplete: IncompleteEvidence[] } {
  const findings: ShapeFinding[] = [];
  const incomplete: IncompleteEvidence[] = [];
  const baselineFields = fieldMap(baseline);
  const candidateFields = fieldMap(candidate);
  const paths = new Set([...baselineFields.keys(), ...candidateFields.keys()]);

  if (baseline.sampleCount < 2 || candidate.sampleCount < 2) {
    incomplete.push({
      endpoint,
      reason: "thin_sample",
      sampleIds: [...baseline.sampleIds, ...candidate.sampleIds]
    });
  }

  for (const path of [...baseline.emptyArrayPaths, ...candidate.emptyArrayPaths]) {
    incomplete.push({
      endpoint,
      reason: "empty_array",
      path,
      sampleIds: [...baseline.sampleIds, ...candidate.sampleIds]
    });
  }

  for (const path of [...baseline.mixedTypePaths, ...candidate.mixedTypePaths]) {
    incomplete.push({
      endpoint,
      reason: "mixed_element_types",
      path,
      sampleIds: [...baseline.sampleIds, ...candidate.sampleIds]
    });
  }

  for (const path of [...paths].sort()) {
    const left = baselineFields.get(path);
    const right = candidateFields.get(path);

    if (!left && right) {
      findings.push(finding("newly_observed", endpoint, path, left, right));
      continue;
    }
    if (left && !right) {
      findings.push(finding("absent", endpoint, path, left, right));
      continue;
    }
    if (!left || !right) continue;

    const leftHadNull = left.nullCount > 0;
    const rightHadNull = right.nullCount > 0;
    if (leftHadNull !== rightHadNull) {
      findings.push(finding("nullable", endpoint, path, left, right));
    }

    if (!sameTypes(nonNullTypes(left.types), nonNullTypes(right.types))) {
      findings.push(finding("type_changing", endpoint, path, left, right));
    }
  }

  return { findings, incomplete };
}

/**
 * Reports newly observed, absent, nullable and type-changing fields.
 *
 * Every finding is classified as `review`. A sampled difference is never a
 * guaranteed breaking change: the other provider may simply not have been
 * sampled on a response that still carries the field.
 */
export function compareResponseShapes(sampling: SamplingReport): ComparisonReport {
  const findings: ShapeFinding[] = [];
  const incomplete: IncompleteEvidence[] = [];

  const baselineEndpoints = new Set(sampling.baseline.map((shape) => shape.endpoint));
  const candidateEndpoints = new Set(sampling.candidate.map((shape) => shape.endpoint));
  const endpoints = [...new Set([...baselineEndpoints, ...candidateEndpoints])].sort();

  for (const endpoint of endpoints) {
    const baseline = findEndpointShape(sampling.baseline, endpoint);
    const candidate = findEndpointShape(sampling.candidate, endpoint);

    if (!baseline || !candidate) {
      incomplete.push({
        endpoint,
        reason: "endpoint_only_on_one_side",
        side: baseline ? "baseline" : "candidate",
        sampleIds: baseline?.sampleIds ?? candidate?.sampleIds ?? []
      });
      continue;
    }

    const compared = compareEndpoint(endpoint, baseline, candidate);
    findings.push(...compared.findings);
    incomplete.push(...compared.incomplete);
  }

  const counts: Record<FindingKind, number> = {
    newly_observed: 0,
    absent: 0,
    nullable: 0,
    type_changing: 0
  };
  for (const item of findings) counts[item.kind] += 1;

  const evidenceComplete = incomplete.length === 0;
  return {
    network: sampling.network,
    sampling,
    findings,
    incomplete,
    evidenceComplete,
    emptyResult: findings.length === 0 && evidenceComplete,
    counts
  };
}
