import { Card, CardHeader, CardTitle } from "@/core/ui";
import { copy } from "../copy";
import { formatSummary } from "../lib/format";
import type { Report } from "../types";
import { CheckpointRangesView } from "./CheckpointRangesView";
import { ReplayBatchesView } from "./ReplayBatchesView";
export function CheckpointRecoveryResult({ result }: { result: Report }) {
  return <div className="space-y-5"><Card><CardHeader><CardTitle>{copy.resultTitle}</CardTitle></CardHeader>
    <p role="status" className="font-semibold">{copy.reportStatus[result.status]}</p>
    <p>{formatSummary(result)}</p><dl className="grid gap-2 sm:grid-cols-3"><div><dt>{copy.network}</dt><dd>{result.network}</dd></div><div><dt>{copy.target}</dt><dd>{result.target}</dd></div><div><dt>{copy.retention}</dt><dd>{result.oldest}–{result.latest}</dd></div></dl>
    {result.status === "incomplete_evidence" && <p className="mt-3 font-semibold text-[#9a513f]">{copy.incomplete}</p>}
    {result.status === "empty" && <p className="mt-3">{result.streams.length ? copy.noBatches : copy.noStreams}</p>}
  </Card><CheckpointRangesView result={result} /><ReplayBatchesView result={result} /></div>;
}
