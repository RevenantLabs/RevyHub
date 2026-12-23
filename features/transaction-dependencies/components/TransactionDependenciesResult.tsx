import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { DataList } from "@/core/ui/DataList";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { copy } from "@/features/transaction-dependencies/copy";
import { DependencyOrderView } from "@/features/transaction-dependencies/components/DependencyOrderView";
import { DraftRequirementsView } from "@/features/transaction-dependencies/components/DraftRequirementsView";
import { formatKind, formatSource } from "@/features/transaction-dependencies/lib/format";
import type {
  DraftSource,
  TransactionDependenciesResult as ResultValue
} from "@/features/transaction-dependencies/types";

export function TransactionDependenciesResult({
  result,
  source
}: {
  result: ResultValue;
  source: DraftSource;
}) {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>{copy.summaryTitle}</CardTitle>
        </CardHeader>
        <DataList
          items={[
            { label: copy.summaryNetwork, value: result.network },
            { label: copy.summaryDrafts, value: String(result.draftCount) },
            { label: copy.summaryKind, value: formatKind(result.resultKind) },
            {
              label: copy.summaryEvidence,
              value: result.evidencePresent ? copy.evidencePresent : copy.evidenceAbsent
            },
            { label: copy.summarySource, value: formatSource(source) },
            { label: copy.summaryOrdered, value: copy.orderList(result.order.ordered) },
            { label: copy.summaryCycles, value: String(result.order.cycles.length) },
            { label: copy.summaryUnresolved, value: String(result.order.unresolved.length) }
          ]}
        />
      </Card>

      {result.requirements.length ? <DraftRequirementsView drafts={result.requirements} /> : null}

      <DependencyOrderView order={result.order} resultKind={result.resultKind} />

      <StatusMessage type="info" title={copy.limitsTitle} description={copy.limitsDescription} />
    </div>
  );
}
