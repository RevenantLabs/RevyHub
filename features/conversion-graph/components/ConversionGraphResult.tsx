import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { DataList } from "@/core/ui/DataList";
import { BoundedRoutesView } from "@/features/conversion-graph/components/BoundedRoutesView";
import { VenueEdgesView } from "@/features/conversion-graph/components/VenueEdgesView";
import { copy } from "@/features/conversion-graph/copy";
import { formatAsset } from "@/features/conversion-graph/lib/format";
import type { ConversionGraphResult as ResultValue } from "@/features/conversion-graph/types";

export function ConversionGraphResult({ result }: { result: ResultValue }) {
  return (
    <div className="space-y-5">
      <Card>
        <CardHeader>
          <CardTitle>{copy.resultTitle}</CardTitle>
        </CardHeader>
        <p className="mb-3 text-sm leading-6 text-[#4e5c73]">{copy.connectivityNotice}</p>
        <p className="mb-3 text-sm leading-6 text-[#4e5c73]">{copy.keyboardHint}</p>
        <div className="grid gap-5 lg:grid-cols-2">
          <section aria-labelledby="conversion-summary-heading">
            <h3 id="conversion-summary-heading" className="mb-2 text-base font-bold text-[#172033]">
              {copy.summaryTitle}
            </h3>
            <DataList
              items={[
                { label: "Snapshot", value: result.snapshotId ?? "—", mono: true },
                { label: "Network", value: result.network ?? "—" },
                { label: "Source", value: formatAsset(result.source) },
                { label: "Destination", value: formatAsset(result.destination) },
                { label: "Hop limit", value: String(result.hopLimit) },
                { label: "Edges", value: String(result.edges.length) },
                { label: "Routes", value: String(result.routes.length) },
                { label: "Components", value: String(result.components.length) },
                { label: "Truncated", value: result.truncated ? "yes" : "no" }
              ]}
            />
          </section>
          <section aria-labelledby="conversion-detail-heading">
            <h3 id="conversion-detail-heading" className="mb-2 text-base font-bold text-[#172033]">
              {copy.detailTitle}
            </h3>
            {result.incompleteEvidence.length ? (
              <div className="mb-3">
                <p className="text-sm font-bold text-[#172033]">{copy.incompleteTitle}</p>
                <ul className="list-disc space-y-1 pl-5 text-sm text-[#4e5c73]">
                  {result.incompleteEvidence.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            {result.snapshotId === "sample-conversion-graph" ? (
              <p className="text-sm text-[#4e5c73]">{copy.sampleAnnotation}</p>
            ) : null}
          </section>
        </div>
      </Card>

      <Card>
        <VenueEdgesView edges={result.edges} exclusions={result.exclusions} />
      </Card>
      <Card>
        <BoundedRoutesView result={result} />
      </Card>
    </div>
  );
}
