import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { DataList } from "@/core/ui/DataList";
import { copy } from "@/features/fee-payer-statement/copy";
import { formatStroops, formatXlmFromStroops } from "@/features/fee-payer-statement/lib/format";
import type { FeePayerStatementReport, StatementSource } from "@/features/fee-payer-statement/types";

function kindLabel(kind: FeePayerStatementReport["kind"]): string {
  if (kind === "complete") return copy.summaryKindComplete;
  if (kind === "incomplete") return copy.summaryKindIncomplete;
  return copy.summaryKindEmpty;
}

function chargedTotal(report: FeePayerStatementReport, stroops: string): string {
  if (report.kind === "incomplete" && report.chargedCount === 0) {
    return copy.summaryNotTotalled;
  }
  return `${formatStroops(stroops)} · ${formatXlmFromStroops(stroops)}`;
}

export function StatementSummary({
  report,
  source
}: {
  report: FeePayerStatementReport;
  source: StatementSource;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.summaryTitle}</CardTitle>
      </CardHeader>
      <div role="region" aria-label={copy.summaryRegion}>
        <DataList
          items={[
            { label: copy.summaryKind, value: kindLabel(report.kind) },
            { label: copy.summaryCharged, value: String(report.chargedCount) },
            {
              label: copy.summarySuccessful,
              value: chargedTotal(report, report.successfulStroops)
            },
            {
              label: copy.summaryFailed,
              value: chargedTotal(report, report.failedStroops)
            },
            {
              label: copy.summaryIncomplete,
              value: String(report.resolution.incomplete.length)
            },
            {
              label: copy.summaryExclusions,
              value: String(report.resolution.exclusions.length)
            },
            {
              label: copy.summarySource,
              value: source.kind === "file" ? copy.sourceFile(source.name) : copy.sourcePasted
            }
          ]}
        />
      </div>
    </Card>
  );
}
