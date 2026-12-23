import { MAX_PATHS_PER_ENDPOINT } from "@/features/response-shapes/lib/limits";
import type {
  ComparisonSide,
  EndpointShape,
  FieldObservation,
  JsonNode,
  JsonType,
  NormalizedSample,
  ParsedBundle,
  SamplingExclusion,
  SamplingReport
} from "@/features/response-shapes/types";

interface PathAcc {
  types: Set<JsonType>;
  presentIds: Set<string>;
  nullIds: Set<string>;
}

interface EndpointAcc {
  sampleIds: string[];
  fields: Map<string, PathAcc>;
  emptyArrayPaths: Set<string>;
  mixedTypePaths: Set<string>;
  exclusions: SamplingExclusion[];
}

function ensurePath(fields: Map<string, PathAcc>, path: string): PathAcc {
  const existing = fields.get(path);
  if (existing) return existing;
  const created: PathAcc = { types: new Set(), presentIds: new Set(), nullIds: new Set() };
  fields.set(path, created);
  return created;
}

/**
 * Walks one body and records field paths.
 *
 * Array indices are never used as field names: every element is merged under
 * `path[]`, so `records[0].id` and `records[1].id` both become `records[].id`.
 */
function walkBody(
  node: JsonNode,
  path: string,
  sample: NormalizedSample,
  acc: EndpointAcc
): void {
  if (path) {
    if (acc.fields.size >= MAX_PATHS_PER_ENDPOINT && !acc.fields.has(path)) return;
    const field = ensurePath(acc.fields, path);
    field.types.add(node.type);
    field.presentIds.add(sample.id);
    if (node.type === "null") field.nullIds.add(sample.id);
  }

  if (node.type === "object") {
    for (const entry of node.entries) {
      const child = path ? `${path}.${entry.key}` : entry.key;
      walkBody(entry.value, child, sample, acc);
    }
    return;
  }

  if (node.type === "array") {
    if (node.items.length === 0) {
      acc.emptyArrayPaths.add(path || "$");
      acc.exclusions.push({
        side: sample.side,
        sampleId: sample.id,
        row: sample.row,
        reason: "empty_array",
        path: path || "$"
      });
      return;
    }

    const elementTypes = new Set(node.items.map((item) => item.type));
    if (elementTypes.size > 1) {
      const mixedPath = `${path || "$"}[]`;
      acc.mixedTypePaths.add(mixedPath);
      acc.exclusions.push({
        side: sample.side,
        sampleId: sample.id,
        row: sample.row,
        reason: "mixed_element_types",
        path: mixedPath
      });
    }

    for (const item of node.items) {
      walkBody(item, `${path}[]`, sample, acc);
    }
  }
}

function toEndpointShape(
  endpoint: string,
  side: ComparisonSide,
  acc: EndpointAcc
): EndpointShape {
  const fields: FieldObservation[] = [...acc.fields.entries()]
    .map(([path, field]) => ({
      path,
      types: [...field.types].sort(),
      presentCount: field.presentIds.size,
      nullCount: field.nullIds.size,
      sampleIds: [...field.presentIds]
    }))
    .sort((a, b) => a.path.localeCompare(b.path));

  return {
    endpoint,
    side,
    sampleCount: acc.sampleIds.length,
    sampleIds: acc.sampleIds,
    fields,
    emptyArrayPaths: [...acc.emptyArrayPaths].sort(),
    mixedTypePaths: [...acc.mixedTypePaths].sort()
  };
}

function sampleSide(
  samples: NormalizedSample[],
  side: ComparisonSide
): { shapes: EndpointShape[]; exclusions: SamplingExclusion[] } {
  const byEndpoint = new Map<string, EndpointAcc>();

  for (const sample of samples) {
    let acc = byEndpoint.get(sample.endpoint);
    if (!acc) {
      acc = {
        sampleIds: [],
        fields: new Map(),
        emptyArrayPaths: new Set(),
        mixedTypePaths: new Set(),
        exclusions: []
      };
      byEndpoint.set(sample.endpoint, acc);
    }
    acc.sampleIds.push(sample.id);
    walkBody(sample.body, "", sample, acc);
  }

  const shapes = [...byEndpoint.entries()]
    .map(([endpoint, acc]) => toEndpointShape(endpoint, side, acc))
    .sort((a, b) => a.endpoint.localeCompare(b.endpoint));

  const exclusions = [...byEndpoint.values()].flatMap((acc) => acc.exclusions);
  return { shapes, exclusions };
}

/**
 * Infers field paths, observed JSON types and presence counts per endpoint.
 *
 * Array positions are never treated as field names. Empty arrays contribute
 * the array path itself and no element fields.
 */
export function sampleResponseShapes(bundle: ParsedBundle): SamplingReport {
  const baseline = sampleSide(bundle.baseline, "baseline");
  const candidate = sampleSide(bundle.candidate, "candidate");
  return {
    network: bundle.network,
    baseline: baseline.shapes,
    candidate: candidate.shapes,
    exclusions: [...baseline.exclusions, ...candidate.exclusions]
  };
}

/** Looks up one inferred endpoint shape. */
export function findEndpointShape(
  shapes: EndpointShape[],
  endpoint: string
): EndpointShape | undefined {
  return shapes.find((shape) => shape.endpoint === endpoint);
}
