import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { copy, findingCopy } from "@/features/sponsorship-chain/copy";
import { operationLabel } from "@/features/sponsorship-chain/lib/format";
import type { ChainResult } from "@/features/sponsorship-chain/types";
export function ChainChecksView({ result }: { result: ChainResult }) {
  if (result.findings.length === 0) return null;
  return <Card><CardHeader><CardTitle>{copy.pairsTitle}</CardTitle></CardHeader>
    <ol className="space-y-3">{result.findings.map((finding, index) => <li key={index} className="rounded border p-3">
      <details><summary className="cursor-pointer font-semibold">{findingCopy[finding.code]} — {finding.beginIndex !== null ? operationLabel(finding.beginIndex) : operationLabel(finding.endIndex!)}</summary>
        <div className="mt-2 space-y-1 break-words">
          <p>{copy.sponsor}: <code className="break-all">{finding.sponsor ?? copy.noBegin}</code></p>
          <p>{copy.sponsored}: <code className="break-all">{finding.sponsored}</code></p>
          <p>{copy.begin}: {finding.beginIndex === null ? copy.noBegin : <a className="underline" href={`#operation-${finding.beginIndex}`}>{operationLabel(finding.beginIndex)}</a>}</p>
          <p>{copy.end}: {finding.endIndex === null ? copy.noEnd : <a className="underline" href={`#operation-${finding.endIndex}`}>{operationLabel(finding.endIndex)}</a>}</p>
        </div>
      </details>
    </li>)}</ol>
  </Card>;
}
