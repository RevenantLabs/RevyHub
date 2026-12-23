import { ok, type Result } from "@/core/result/result";
import type { Input, Report, ErrorCode } from "../types";
import { normalizeRanges } from "./checkpoint-ranges";
import { buildBatches } from "./replay-batches";

export function analyze(input: Input): Result<Report, ErrorCode> {
  const streams = normalizeRanges(input).map(range => ({ ...range, ...buildBatches(range, input) }));
  const incomplete = streams.some(stream => ["missing_history", "outside_retention", "incomplete_evidence"].includes(stream.status));
  const batchCount = streams.reduce((sum, stream) => sum + stream.batches.length, 0);
  return ok({ network: input.network, target: input.target.toString(), oldest: input.oldest.toString(), latest: input.latest.toString(), status: incomplete ? "incomplete_evidence" : batchCount ? "ready" : "empty", streams, batchCount, truncatedStreams: streams.filter(stream => stream.truncated).length });
}
