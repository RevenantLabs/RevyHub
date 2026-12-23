import { err, ok, type Result } from "@/core/result/result";
import { asString, objectGet, parseJsonDocument } from "@/features/response-shapes/lib/json-document";
import {
  MAX_ENDPOINT_LENGTH,
  MAX_INPUT_CHARS,
  MAX_NETWORK_LENGTH,
  MAX_SAMPLE_ID_LENGTH,
  MAX_SAMPLES_PER_SIDE
} from "@/features/response-shapes/lib/limits";
import { containsSecretKey } from "@/features/response-shapes/lib/secret-scan";
import type {
  ComparisonSide,
  JsonNode,
  NormalizedSample,
  ParsedBundle,
  RawResponseShapesInput,
  ResponseShapesErrorCode,
  ResponseShapesErrorDetail
} from "@/features/response-shapes/types";

type SchemaResult<T> = Result<T, ResponseShapesErrorCode, ResponseShapesErrorDetail>;

function fail(
  code: ResponseShapesErrorCode,
  detail?: ResponseShapesErrorDetail
): SchemaResult<never> {
  return detail ? err(code, detail) : err(code);
}

function parseSide(
  node: JsonNode | undefined,
  side: ComparisonSide
): SchemaResult<NormalizedSample[]> {
  if (!node) return fail("invalid_shape", { field: side, side });
  if (node.type !== "array") return fail("invalid_shape", { field: side, side });
  if (node.items.length === 0) return fail("invalid_shape", { field: side, side });
  if (node.items.length > MAX_SAMPLES_PER_SIDE) return fail("too_many_samples", { field: side, side });

  const samples: NormalizedSample[] = [];
  const seen = new Set<string>();

  for (let index = 0; index < node.items.length; index += 1) {
    const row = index + 1;
    const item = node.items[index];
    if (item.type !== "object") {
      return fail("invalid_sample", { field: "sample", row, side });
    }

    const id = asString(objectGet(item, "id"));
    if (!id || !id.trim()) return fail("invalid_sample", { field: "id", row, side });
    if (id.length > MAX_SAMPLE_ID_LENGTH) return fail("invalid_sample", { field: "id", row, side });
    if (seen.has(id)) return fail("duplicate_id", { field: "id", row, side });
    seen.add(id);

    const endpoint = asString(objectGet(item, "endpoint"));
    if (!endpoint || !endpoint.trim()) {
      return fail("invalid_sample", { field: "endpoint", row, side });
    }
    if (endpoint.length > MAX_ENDPOINT_LENGTH) {
      return fail("invalid_sample", { field: "endpoint", row, side });
    }

    const body = objectGet(item, "body");
    if (!body) return fail("invalid_sample", { field: "body", row, side });

    samples.push({
      id: id.trim(),
      endpoint: endpoint.trim(),
      row,
      side,
      body
    });
  }

  return ok(samples);
}

/**
 * Validates pasted input before any shape walk.
 *
 * Order: secret keys on the `S` prefix, then the character bound, then JSON
 * parse, then envelope shape. The secret is never copied into the result.
 */
export function parseResponseShapesInput(
  raw: RawResponseShapesInput
): SchemaResult<ParsedBundle> {
  const bundle = raw.bundle;
  if (containsSecretKey(bundle)) return fail("secret_key");
  if (!bundle.trim()) return fail("empty_input", { field: "bundle" });
  if (bundle.length > MAX_INPUT_CHARS) return fail("input_too_large", { field: "bundle" });

  const parsed = parseJsonDocument(bundle);
  if (!parsed.ok) {
    const line = parsed.detail?.line;
    return fail(parsed.code, line ? { field: `line ${line}` } : { field: "bundle" });
  }

  if (parsed.value.type !== "object") return fail("invalid_shape", { field: "bundle" });

  const networkNode = objectGet(parsed.value, "network");
  let network: string | null = null;
  if (networkNode) {
    const networkValue = asString(networkNode);
    if (networkValue === null) return fail("invalid_shape", { field: "network" });
    if (networkValue.length > MAX_NETWORK_LENGTH) return fail("input_too_large", { field: "network" });
    network = networkValue;
  }

  const baseline = parseSide(objectGet(parsed.value, "baseline"), "baseline");
  if (!baseline.ok) return baseline;
  const candidate = parseSide(objectGet(parsed.value, "candidate"), "candidate");
  if (!candidate.ok) return candidate;

  return ok({
    network,
    baseline: baseline.value,
    candidate: candidate.value
  });
}
