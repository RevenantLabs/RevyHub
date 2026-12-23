"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { DataList } from "@/core/ui/DataList";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { copy } from "@/features/storage-trends/copy";
import { anchorId, formatByteSize, formatExactInteger } from "@/features/storage-trends/lib/format";
import { EntrySizesView } from "@/features/storage-trends/components/EntrySizesView";
import { GrowthRankingView } from "@/features/storage-trends/components/GrowthRankingView";
import type { StorageTrendsReport } from "@/features/storage-trends/types";

type ViewId = "summary" | "detail";

export function StorageTrendsResult({ report }: { report: StorageTrendsReport }) {
  const [view, setView] = useState<ViewId>("summary");
  const tablistId = useId();
  const summaryTab = useRef<HTMLButtonElement>(null);
  const detailTab = useRef<HTMLButtonElement>(null);

  function selectView(next: ViewId) {
    setView(next);
    (next === "summary" ? summaryTab : detailTab).current?.focus();
  }

  function onTabKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft" || event.key === "Home" || event.key === "End") {
      event.preventDefault();
      if (event.key === "Home") selectView("summary");
      else if (event.key === "End") selectView("detail");
      else selectView(view === "summary" ? "detail" : "summary");
    }
  }

  function openSource(path: string) {
    setView("detail");
    requestAnimationFrame(() => {
      document.getElementById(anchorId(path))?.scrollIntoView({ block: "nearest" });
    });
  }

  return (
    <div
      className="space-y-4"
      style={{ width: "100%", maxWidth: "100%", minWidth: 0, overflowX: "hidden", contain: "inline-size" }}
    >
      {report.emptyResult ? (
        <StatusMessage type="info" title={copy.emptyResultTitle} description={copy.emptyResultDescription} />
      ) : null}
      {!report.evidenceComplete ? (
        <StatusMessage type="warning" title={copy.incompleteTitle} description={copy.incompleteDescription} />
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>{copy.overviewTitle}</CardTitle>
        </CardHeader>
        <p className="text-xs leading-5 text-[#68758a]">{copy.disclaimer}</p>
        <DataList
          items={[
            {
              label: copy.labelNetwork,
              value: report.networkPassphrase ?? copy.unspecifiedNetwork
            },
            {
              label: copy.labelContract,
              value: report.contractId ? (
                <span style={{ display: "block", maxWidth: "100%", wordBreak: "break-all", overflowWrap: "anywhere" }}>
                  {report.contractId}
                </span>
              ) : (
                copy.allContracts
              ),
              mono: Boolean(report.contractId)
            },
            { label: copy.labelSnapshots, value: formatExactInteger(String(report.snapshots.length)), mono: true },
            {
              label: copy.columnBytes,
              value: report.totals.map((row) => `${row.ledgerSeq}: ${formatByteSize(row.observedEncodedBytes)}`).join(" · ")
            }
          ]}
        />
      </Card>

      <div
        role="tablist"
        aria-label={copy.viewsLabel}
        id={tablistId}
        className="flex flex-wrap gap-2"
        onKeyDown={onTabKey}
      >
        <button
          ref={summaryTab}
          type="button"
          role="tab"
          id={`${tablistId}-summary`}
          aria-selected={view === "summary"}
          aria-controls={`${tablistId}-summary-panel`}
          tabIndex={view === "summary" ? 0 : -1}
          className="min-h-11 rounded-md border border-black/10 bg-[#d9f4ff] px-4 py-2 text-sm font-extrabold text-[#172033] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7] aria-selected:bg-[#ff8b7a] aria-selected:text-white"
          onClick={() => selectView("summary")}
        >
          {copy.summaryTab}
        </button>
        <button
          ref={detailTab}
          type="button"
          role="tab"
          id={`${tablistId}-detail`}
          aria-selected={view === "detail"}
          aria-controls={`${tablistId}-detail-panel`}
          tabIndex={view === "detail" ? 0 : -1}
          className="min-h-11 rounded-md border border-black/10 bg-[#d9f4ff] px-4 py-2 text-sm font-extrabold text-[#172033] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7] aria-selected:bg-[#ff8b7a] aria-selected:text-white"
          onClick={() => selectView("detail")}
        >
          {copy.detailTab}
        </button>
      </div>

      <div
        role="tabpanel"
        id={`${tablistId}-summary-panel`}
        aria-labelledby={`${tablistId}-summary`}
        hidden={view !== "summary"}
      >
        <GrowthRankingView
          totals={report.totals}
          contributors={report.contributors}
          findings={report.findings}
          onOpenSource={openSource}
        />
      </div>
      <div
        role="tabpanel"
        id={`${tablistId}-detail-panel`}
        aria-labelledby={`${tablistId}-detail`}
        hidden={view !== "detail"}
      >
        <EntrySizesView snapshots={report.snapshots} exclusions={report.exclusions} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{copy.limitsTitle}</CardTitle>
        </CardHeader>
        <ul className="list-disc space-y-1 pl-5 text-sm text-[#4e5c73]">
          {copy.limits.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
