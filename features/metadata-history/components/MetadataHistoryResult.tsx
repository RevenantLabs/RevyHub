import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { DataList } from "@/core/ui/DataList";
import { CurrencySnapshotsView } from "@/features/metadata-history/components/CurrencySnapshotsView";
import { EvidenceNotice } from "@/features/metadata-history/components/EvidenceNotice";
import { FieldRevisionsView } from "@/features/metadata-history/components/FieldRevisionsView";
import { copy } from "@/features/metadata-history/copy";
import { formatAssetIdentity } from "@/features/metadata-history/lib/format";
import type { MetadataHistoryResult as MetadataHistoryResultValue } from "@/features/metadata-history/types";

export function MetadataHistoryResult({ result }: { result: MetadataHistoryResultValue }) {
  return (
    <div className="space-y-5">
      <EvidenceNotice result={result} />
      <Card>
        <CardHeader>
          <CardTitle>{copy.resultTitle}</CardTitle>
        </CardHeader>
        <DataList
          items={[
            { label: "Asset", value: formatAssetIdentity(result.code, result.issuer), mono: true },
            { label: "Outcome", value: result.kind }
          ]}
        />
        {result.annotation ? (
          <p className="mt-3 text-sm text-[#4e5c73]">
            <span className="font-bold">{copy.sampleAnnotationTitle}. </span>
            {result.annotation}
          </p>
        ) : null}
        {result.expectedOutput ? (
          <p className="mt-2 text-sm text-[#4e5c73]">
            <span className="font-bold">{copy.expectedOutputTitle}. </span>
            {result.expectedOutput}
          </p>
        ) : null}
        <p className="mt-3 text-sm text-[#4e5c73]">{copy.verificationNote}</p>
      </Card>
      <CurrencySnapshotsView snapshots={result.snapshots} />
      <FieldRevisionsView revisions={result.revisions} />
    </div>
  );
}
