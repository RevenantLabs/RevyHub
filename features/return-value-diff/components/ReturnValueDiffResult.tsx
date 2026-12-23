import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { DataList } from "@/core/ui/DataList";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { captureLabels, copy } from "@/features/return-value-diff/copy";
import { ReturnDeltasView } from "@/features/return-value-diff/components/ReturnDeltasView";
import { TypedValuesView } from "@/features/return-value-diff/components/TypedValuesView";
import type { ReturnValueReport } from "@/features/return-value-diff/types";

function Verdict({ report }: { report: ReturnValueReport }) {
  if (report.incomplete) {
    return (
      <StatusMessage
        type="warning"
        title={copy.incompleteTitle}
        description={copy.incompleteDescription}
      />
    );
  }
  if (report.failedVsEmpty) {
    return (
      <StatusMessage
        type="warning"
        title={copy.failedVsEmptyTitle}
        description={copy.failedVsEmptyDescription}
      />
    );
  }
  if (report.emptyResult) {
    return (
      <StatusMessage
        type="info"
        title={copy.emptyResultTitle}
        description={copy.emptyResultDescription}
      />
    );
  }
  if (report.before.status === "failed" || report.after.status === "failed") {
    return (
      <StatusMessage type="warning" title={copy.failedTitle} description={copy.failedDescription} />
    );
  }
  if (report.identical) {
    return (
      <StatusMessage
        type="success"
        title={copy.identicalTitle}
        description={copy.identicalDescription}
      />
    );
  }
  return (
    <StatusMessage
      type="warning"
      title={copy.differencesTitle}
      description={copy.differencesDescription}
    />
  );
}

export function ReturnValueDiffResult({ report }: { report: ReturnValueReport }) {
  const { counts } = report;

  return (
    <div className="space-y-4">
      <Verdict report={report} />

      <Card>
        <CardHeader>
          <CardTitle>{copy.overviewTitle}</CardTitle>
        </CardHeader>
        <DataList
          items={[
            { label: copy.labelBeforeStatus, value: captureLabels[report.before.status] },
            { label: copy.labelAfterStatus, value: captureLabels[report.after.status] },
            { label: copy.labelTypeChanged, value: String(counts.type_changed), mono: true },
            { label: copy.labelChanged, value: String(counts.changed), mono: true },
            { label: copy.labelAdded, value: String(counts.added), mono: true },
            { label: copy.labelRemoved, value: String(counts.removed), mono: true },
            { label: copy.labelUnknown, value: String(counts.unknown), mono: true },
            { label: copy.labelUnchanged, value: String(counts.unchanged), mono: true }
          ]}
        />
      </Card>

      <TypedValuesView before={report.before} after={report.after} />
      <ReturnDeltasView root={report.root} />

      <Card>
        <CardHeader>
          <CardTitle>{copy.limitsTitle}</CardTitle>
        </CardHeader>
        <ul className="list-disc space-y-1 pl-5 text-xs leading-5 text-[#4e5c73]">
          {copy.limits.map((limit) => (
            <li key={limit}>{limit}</li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
