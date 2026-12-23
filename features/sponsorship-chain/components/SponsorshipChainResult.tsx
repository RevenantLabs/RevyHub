import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { copy } from "@/features/sponsorship-chain/copy";
import { SponsorPairsView } from "@/features/sponsorship-chain/components/SponsorPairsView";
import { ChainChecksView } from "@/features/sponsorship-chain/components/ChainChecksView";
import type { ChainResult } from "@/features/sponsorship-chain/types";
export function SponsorshipChainResult({ result }: { result: ChainResult }) {
  const title = result.status === "empty" ? copy.emptyResult : result.status === "incomplete" ? copy.incomplete : copy.complete;
  return <div className="space-y-5">
    <Card aria-live="polite"><CardHeader><CardTitle>{title}</CardTitle></CardHeader>
      {result.status === "empty" ? <p>{copy.emptyResultHint}</p> : null}
      <p>{result.findings.length} {copy.pairsTitle.toLowerCase()}</p>
    </Card>
    <ChainChecksView result={result} />
    <SponsorPairsView result={result} />
  </div>;
}
