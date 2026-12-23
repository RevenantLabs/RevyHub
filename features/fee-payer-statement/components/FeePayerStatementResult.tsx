import { Card, CardDescription, CardHeader, CardTitle } from "@/core/ui/Card";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { copy } from "@/features/fee-payer-statement/copy";
import { DailyFeesView } from "@/features/fee-payer-statement/components/DailyFeesView";
import { IncompleteEvidence } from "@/features/fee-payer-statement/components/IncompleteEvidence";
import { PayerResolutionView } from "@/features/fee-payer-statement/components/PayerResolutionView";
import { StatementSummary } from "@/features/fee-payer-statement/components/StatementSummary";
import type { FeePayerStatementReport, StatementSource } from "@/features/fee-payer-statement/types";

export function FeePayerStatementResult({
  report,
  source
}: {
  report: FeePayerStatementReport;
  source: StatementSource;
}) {
  return (
    <div className="space-y-4" role="region" aria-label={copy.detailRegion}>
      {report.kind === "empty" ? (
        <StatusMessage
          type="info"
          title={copy.emptyResultTitle}
          description={copy.emptyResultDescription}
        />
      ) : null}

      <StatementSummary report={report} source={source} />
      <IncompleteEvidence records={report.resolution.incomplete} />
      {report.days.length ? <DailyFeesView days={report.days} /> : null}
      {report.kind !== "empty" ? <PayerResolutionView resolution={report.resolution} /> : null}

      <Card>
        <CardHeader>
          <CardTitle>{copy.limitsTitle}</CardTitle>
          <CardDescription>{copy.limitsDescription}</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
