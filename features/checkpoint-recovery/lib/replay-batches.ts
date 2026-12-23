import type { Input, StreamPlan, Batch } from "../types";

/** A cap applies per stream. Total count remains visible when output is truncated. */
export function buildBatches(range: StreamPlan, input: Input): Pick<StreamPlan, "batches" | "totalBatches" | "truncated"> {
  if (range.status !== "ready") return { batches: [], totalBatches: "0", truncated: false };
  const next = BigInt(range.next);
  const pending = input.target - next + 1n;
  const total = (pending + input.maxBatch - 1n) / input.maxBatch;
  const visible = Number(total < BigInt(input.limit) ? total : BigInt(input.limit));
  const batches: Batch[] = [];
  for (let index = 0; index < visible; index++) {
    const start = next + BigInt(index) * input.maxBatch;
    const end = start + input.maxBatch - 1n < input.target ? start + input.maxBatch - 1n : input.target;
    batches.push({ start: start.toString(), end: end.toString(), count: (end - start + 1n).toString() });
  }
  return { batches, totalBatches: total.toString(), truncated: total > BigInt(input.limit) };
}
