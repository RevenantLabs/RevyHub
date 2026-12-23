import { err, ok, type Result } from "@/core/result/result";
import type { ErrorCode, Input, Issue, Semantics, Stream } from "./types";
import { MAX_INPUT, MAX_STREAMS, MAX_LEDGER, MAX_LIMIT } from "./lib/limits";
import { containsSensitiveInput } from "./lib/input-guards";

type Parsed = Result<Input, ErrorCode, Issue>;
const object = (value: unknown): value is Record<string, unknown> => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const fail = (code: ErrorCode, at: string): Parsed => err(code, { code, at });
function integer(value: unknown, minimum = 0n): bigint | null {
  if (typeof value !== "string" || !/^(0|[1-9][0-9]{0,9})$/.test(value)) return null;
  const n = BigInt(value);
  return n >= minimum && n <= MAX_LEDGER ? n : null;
}
/** Validate size and sensitive text before JSON.parse or retaining any derived state. */
export function parseInput(raw: string): Parsed {
  if (!raw.trim()) return fail("empty_input", "input");
  if (raw.length > MAX_INPUT) return fail("input_too_large", "input");
  if (containsSensitiveInput(raw)) return fail("sensitive_input", "input");
  let value: unknown;
  try { value = JSON.parse(raw); } catch { return fail("invalid_json", "input"); }
  if (!object(value)) return fail("invalid_field", "root");
  const network = value.network;
  if (typeof network !== "string" || !/^[A-Za-z0-9][A-Za-z0-9 _.-]{0,63}$/.test(network)) return fail("invalid_field", "network");
  const target = integer(value.target, 1n);
  const oldest = integer(value.oldestRetained, 1n);
  const latest = integer(value.latestRetained, 1n);
  const maxBatch = integer(value.maxBatch, 1n);
  if (target === null) return fail("invalid_field", "target");
  if (oldest === null) return fail("invalid_field", "oldestRetained");
  if (latest === null || latest < oldest) return fail("invalid_field", "latestRetained");
  if (maxBatch === null) return fail("invalid_field", "maxBatch");
  const limitValue = integer(value.maxBatches, 1n);
  if (limitValue === null || limitValue > BigInt(MAX_LIMIT)) return fail("invalid_field", "maxBatches");
  if (!Array.isArray(value.streams) || value.streams.length > MAX_STREAMS) return fail("invalid_field", "streams");
  const seen = new Set<string>();
  const streams: Stream[] = [];
  for (const [index, row] of value.streams.entries()) {
    const at = `streams[${index}]`;
    if (!object(row)) return fail("invalid_row", at);
    if (typeof row.id !== "string" || !/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,63}$/.test(row.id)) return fail("invalid_row", `${at}.id`);
    if (seen.has(row.id)) return fail("duplicate_stream", `${at}.id`);
    seen.add(row.id);
    if (row.semantics !== "inclusive" && row.semantics !== "exclusive") return fail("invalid_row", `${at}.semantics`);
    const checkpoint = integer(row.checkpoint, row.semantics === "exclusive" ? 1n : 0n);
    if (checkpoint === null) return fail("invalid_row", `${at}.checkpoint`);
    if (checkpoint > target + (row.semantics === "exclusive" ? 1n : 0n)) return fail("invalid_row", `${at}.checkpoint`);
    streams.push({ id: row.id, checkpoint, semantics: row.semantics as Semantics, row: index + 1 });
  }
  return ok({ network, target, oldest, latest, maxBatch, limit: Number(limitValue), streams });
}
