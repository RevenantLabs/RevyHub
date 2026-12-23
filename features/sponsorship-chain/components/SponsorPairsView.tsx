import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { copy } from "@/features/sponsorship-chain/copy";
import { operationLabel } from "@/features/sponsorship-chain/lib/format";
import { isBegin, isEnd } from "@/features/sponsorship-chain/schema";
import type { ChainResult } from "@/features/sponsorship-chain/types";
export function SponsorPairsView({ result }: { result: ChainResult }) {
  return <Card><CardHeader><CardTitle>{copy.inputsTitle}</CardTitle></CardHeader>
    {result.input.network ? <p className="mb-3 text-sm">{copy.network}: {result.input.network}</p> : null}
    <ol className="space-y-3">{result.input.operations.map((operation) => <li id={`operation-${operation.index}`} key={operation.index} className="rounded border p-3 break-words">
      <h3 className="font-semibold">{operationLabel(operation.index)}: {operation.type}</h3>
      <p>{copy.source}: <code className="break-all">{operation.effectiveSource}</code> ({operation.inherited ? copy.inherited : copy.explicit})</p>
      {isBegin(operation.type) ? <p>{copy.sponsored}: <code className="break-all">{operation.sponsoredId}</code></p> : null}
      {!isBegin(operation.type) && !isEnd(operation.type) ? <p>{copy.unsupported}</p> : null}
      <details className="mt-2"><summary className="cursor-pointer underline">{copy.rawFields}</summary><pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-all text-xs">{JSON.stringify(operation.raw, null, 2)}</pre></details>
    </li>)}</ol>
  </Card>;
}
