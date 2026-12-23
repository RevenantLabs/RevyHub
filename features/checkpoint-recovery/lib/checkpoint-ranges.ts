import type { Input, StreamPlan } from "../types";

/** Inclusive checkpoint is the last completed ledger; exclusive is the next ledger. */
export function normalizeRanges(input: Input): StreamPlan[] {
  return input.streams.map(stream => {
    const next = stream.checkpoint + (stream.semantics === "inclusive" ? 1n : 0n);
    const pending = next <= input.target;
    const status: StreamPlan["status"] = !pending ? "tip" : next < input.oldest ? "missing_history" : next > input.latest ? "outside_retention" : input.target > input.latest ? "incomplete_evidence" : "ready";
    const missingEnd = input.oldest - 1n < input.target ? input.oldest - 1n : input.target;
    return { id: stream.id, row: stream.row, checkpoint: stream.checkpoint.toString(), semantics: stream.semantics, next: next.toString(), status, missing: status === "missing_history" ? { start: next.toString(), end: missingEnd.toString(), count: (missingEnd - next + 1n).toString() } : undefined, batches: [], totalBatches: "0", truncated: false };
  });
}
