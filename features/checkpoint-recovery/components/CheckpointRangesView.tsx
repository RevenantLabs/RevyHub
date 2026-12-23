import { Card, CardHeader, CardTitle } from "@/core/ui";
import { copy } from "../copy";
import type { Report } from "../types";
export function CheckpointRangesView({ result }: { result: Report }) {
  return <Card><CardHeader><CardTitle>{copy.rangeTitle}</CardTitle></CardHeader><ul className="space-y-3">{result.streams.map(stream => <li key={stream.id} className="rounded border p-3">
    <details><summary className="cursor-pointer font-semibold">{stream.id} — {copy.status[stream.status]} · {copy.openDetails}</summary>
      <dl className="mt-2 grid gap-2 sm:grid-cols-3"><div><dt>{copy.source(stream.row)}</dt><dd>{stream.id}</dd></div><div><dt>{copy.checkpoint}</dt><dd>{stream.checkpoint} ({stream.semantics})</dd></div><div><dt>{copy.next}</dt><dd>{stream.next}</dd></div></dl>
      {stream.missing && <p className="mt-2 font-semibold text-[#9f342d]">{copy.missing(stream.missing.start, stream.missing.end)}</p>}
    </details></li>)}</ul></Card>;
}
