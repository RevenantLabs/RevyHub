import { Card, CardHeader, CardTitle } from "@/core/ui";
import { copy } from "../copy";
import { formatBatch } from "../lib/format";
import type { Report } from "../types";
export function ReplayBatchesView({ result }: { result: Report }) {
  return <Card><CardHeader><CardTitle>{copy.batchTitle}</CardTitle></CardHeader><div className="space-y-3">{result.streams.filter(stream => stream.batches.length).map(stream => <details key={stream.id} className="rounded border p-3">
    <summary className="cursor-pointer font-semibold">{stream.id} · {copy.source(stream.row)} · {stream.batches.length} / {stream.totalBatches} {copy.batchCount.toLowerCase()}</summary>
    <ol className="mt-2 list-inside list-decimal space-y-1">{stream.batches.map(batch => <li key={batch.start}>{formatBatch(batch.start, batch.end)} ({batch.count})</li>)}</ol>
    {stream.truncated && <p className="mt-2 font-semibold">{copy.truncated(stream.batches.length, stream.totalBatches)}</p>}
  </details>)}</div></Card>;
}
