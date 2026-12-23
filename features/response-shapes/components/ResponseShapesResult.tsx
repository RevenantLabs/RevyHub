"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { DataList } from "@/core/ui/DataList";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { copy } from "@/features/response-shapes/copy";
import { ShapeComparisonView } from "@/features/response-shapes/components/ShapeComparisonView";
import { ShapeSamplingView } from "@/features/response-shapes/components/ShapeSamplingView";
import { ViewTabs, type ResultView } from "@/features/response-shapes/components/ViewTabs";
import type { ComparisonReport } from "@/features/response-shapes/types";

function Verdict({ report }: { report: ComparisonReport }) {
  if (!report.evidenceComplete) {
    return (
      <StatusMessage type="warning" title={copy.incompleteTitle} description={copy.incompleteDescription} />
    );
  }
  if (report.emptyResult) {
    return (
      <StatusMessage type="success" title={copy.emptyResultTitle} description={copy.emptyResultDescription} />
    );
  }
  return <StatusMessage type="info" title={copy.reviewTitle} description={copy.reviewDescription} />;
}

export function ResponseShapesResult({ report }: { report: ComparisonReport }) {
  const [view, setView] = useState<ResultView>("summary");
  const baselineCount = report.sampling.baseline.reduce((sum, shape) => sum + shape.sampleCount, 0);
  const candidateCount = report.sampling.candidate.reduce((sum, shape) => sum + shape.sampleCount, 0);

  return (
    <div className="space-y-4">
      <Verdict report={report} />
      <ViewTabs value={view} onChange={setView} />

      <div
        role="tabpanel"
        id={`panel-${view}`}
        aria-labelledby={`tab-${view}`}
        tabIndex={0}
        className="space-y-4 outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7]"
      >
        {view === "summary" ? (
          <>
            <Card>
              <CardHeader>
                <CardTitle>{copy.overviewTitle}</CardTitle>
              </CardHeader>
              <p className="mb-3 text-xs leading-5 text-[#68758a]">{copy.disclaimer}</p>
              <DataList
                items={[
                  {
                    label: copy.labelNetwork,
                    value: report.network ?? copy.networkUnknown,
                    mono: Boolean(report.network)
                  },
                  { label: copy.labelBaselineSamples, value: String(baselineCount), mono: true },
                  { label: copy.labelCandidateSamples, value: String(candidateCount), mono: true },
                  { label: copy.labelNewlyObserved, value: String(report.counts.newly_observed), mono: true },
                  { label: copy.labelAbsent, value: String(report.counts.absent), mono: true },
                  { label: copy.labelNullable, value: String(report.counts.nullable), mono: true },
                  { label: copy.labelTypeChanging, value: String(report.counts.type_changing), mono: true }
                ]}
              />
            </Card>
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
          </>
        ) : null}

        {view === "sampling" ? <ShapeSamplingView sampling={report.sampling} /> : null}
        {view === "comparison" ? <ShapeComparisonView report={report} /> : null}
      </div>
    </div>
  );
}
