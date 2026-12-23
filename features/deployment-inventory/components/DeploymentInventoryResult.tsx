import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { DataList } from "@/core/ui/DataList";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { copy } from "@/features/deployment-inventory/copy";
import { CodeReuseView } from "@/features/deployment-inventory/components/CodeReuseView";
import { DeploymentRecordsView } from "@/features/deployment-inventory/components/DeploymentRecordsView";
import {
  fill,
  formatEvidence,
  formatNetwork
} from "@/features/deployment-inventory/lib/format";
import type { InventoryReport, InventorySource } from "@/features/deployment-inventory/types";

function sourceLabel(source: InventorySource): string {
  if (source.kind === "sample") return copy.sourceSample;
  if (source.kind === "file") return fill(copy.sourceFile, { name: source.name });
  return copy.sourcePasted;
}

export function DeploymentInventoryResult({
  report,
  source
}: {
  report: InventoryReport;
  source: InventorySource;
}) {
  return (
    <div className="space-y-4">
      <nav aria-label="Inventory sections" className="flex flex-wrap gap-3 text-sm">
        <a className="underline underline-offset-2" href="#inventory-summary">
          {copy.skipSummary}
        </a>
        <a className="underline underline-offset-2" href="#deployment-records">
          {copy.skipRecords}
        </a>
        <a className="underline underline-offset-2" href="#code-reuse">
          {copy.skipReuse}
        </a>
      </nav>

      {report.evidence === "empty" ? (
        <StatusMessage type="info" title={copy.emptyResultTitle} description={copy.emptyResultDescription} />
      ) : null}
      {report.evidence === "incomplete" ? (
        <StatusMessage type="warning" title={copy.incompleteTitle} description={copy.incompleteDescription} />
      ) : null}
      {report.evidence === "complete" ? (
        <StatusMessage type="success" title={copy.completeTitle} description={copy.completeDescription} />
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle id="inventory-summary">{copy.summaryTitle}</CardTitle>
        </CardHeader>
        <DataList
          items={[
            { label: copy.labelNetwork, value: formatNetwork(report.network) },
            { label: copy.labelPassphrase, value: report.network.passphrase, mono: true },
            { label: copy.labelContracts, value: String(report.contractCount), mono: true },
            { label: copy.labelWasm, value: String(report.wasmContractCount), mono: true },
            { label: copy.labelNative, value: String(report.nativeAssetCount), mono: true },
            { label: copy.labelInstallations, value: String(report.installations.length), mono: true },
            { label: copy.labelReuse, value: String(report.reuseCount), mono: true },
            { label: copy.labelMissing, value: String(report.missingLinkCount), mono: true },
            { label: copy.labelConflicts, value: String(report.conflictCount), mono: true },
            { label: copy.labelChanged, value: String(report.codeChangedCount), mono: true },
            { label: copy.labelEvidence, value: formatEvidence(report.evidence) },
            { label: copy.labelSource, value: sourceLabel(source) }
          ]}
        />
      </Card>

      {report.evidence === "empty" ? null : (
        <>
          <DeploymentRecordsView report={report} />
          <CodeReuseView findings={report.findings} />
        </>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{copy.limitsTitle}</CardTitle>
        </CardHeader>
        <ul className="list-disc space-y-1 pl-5 text-sm leading-6 text-[#4e5c73]">
          {copy.limits.map((limit) => (
            <li key={limit}>{limit}</li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
