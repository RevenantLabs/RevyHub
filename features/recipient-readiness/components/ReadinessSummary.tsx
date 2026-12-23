import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { DataList } from "@/core/ui/DataList";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { copy, verdictCopy } from "@/features/recipient-readiness/copy";
import { formatAsset, formatKind, sourceLabel } from "@/features/recipient-readiness/lib/format";
import type { ReadinessReport, ReadinessSource } from "@/features/recipient-readiness/types";

export function ReadinessSummary({
  report,
  source,
  onOpenDetail
}: {
  report: ReadinessReport;
  source: ReadinessSource;
  onOpenDetail?: () => void;
}) {
  if (report.kind === "empty") {
    return (
      <StatusMessage
        type="info"
        title={copy.emptyResultTitle}
        description={copy.emptyResultDescription}
      />
    );
  }

  return (
    <div className="space-y-4">
      {report.kind === "incomplete_evidence" ? (
        <StatusMessage type="warning" title={copy.kindIncomplete} description={copy.indexHint} />
      ) : (
        <StatusMessage type="success" title={copy.kindComplete} />
      )}

      <Card>
        <CardHeader>
          <CardTitle>{copy.summaryTitle}</CardTitle>
        </CardHeader>
        <DataList
          items={[
            { label: copy.summaryAsset, value: formatAsset(report.asset), mono: true },
            { label: copy.summaryKind, value: formatKind(report.kind) },
            { label: copy.summaryPayments, value: String(report.ledger.length) },
            { label: copy.summaryReady, value: String(report.readyCount) },
            { label: copy.summaryBlocked, value: String(report.blockedCount) },
            { label: copy.summaryIncomplete, value: String(report.incompleteCount) },
            {
              label: copy.summarySource,
              value: sourceLabel(source.kind, source.kind === "file" ? source.name : undefined)
            }
          ]}
        />
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{copy.ledgerTitle}</CardTitle>
        </CardHeader>
        <ul className="space-y-2">
          {report.ledger.map((line) => (
            <li key={line.row}>
              <a
                href={`#payment-row-${line.row}`}
                className="block rounded-md border border-[#e3ebf5] px-3 py-2 text-sm text-[#172033] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7]"
                onClick={() => onOpenDetail?.()}
              >
                {copy.rowHeading(line.row)} · {verdictCopy[line.verdict]}
              </a>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
