"use client";

import { StatusMessage } from "@/core/ui/StatusMessage";
import { copy, outcomeCopy } from "@/features/settlement-delay/copy";
import { ConfirmationJoinView } from "@/features/settlement-delay/components/ConfirmationJoinView";
import { DelayStatisticsView } from "@/features/settlement-delay/components/DelayStatisticsView";
import { formatSource } from "@/features/settlement-delay/lib/format";
import type { SettlementDelayReport, SettlementDelaySource } from "@/features/settlement-delay/types";

export function SettlementDelayResult({
  report,
  source
}: {
  report: SettlementDelayReport;
  source: SettlementDelaySource;
}) {
  const outcome = outcomeCopy[report.outcome];
  const tone = report.outcome === "complete" ? "success" : report.outcome === "empty" ? "info" : "warning";

  return (
    <div className="space-y-4">
      <nav aria-label={copy.viewTabsLabel} className="flex flex-wrap gap-3">
        <a
          href="#settlement-delay-summary"
          className="text-sm font-semibold text-[#146783] underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7]"
        >
          {copy.summaryTab}
        </a>
        <a
          href="#settlement-delay-detail"
          className="text-sm font-semibold text-[#146783] underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7]"
        >
          {copy.detailTab}
        </a>
      </nav>

      <StatusMessage type={tone} title={outcome.title} description={outcome.description} />

      <DelayStatisticsView report={report} sourceLabel={formatSource(source)} />

      <section id="settlement-delay-detail" aria-label={copy.detailTitle}>
        <ConfirmationJoinView payments={report.payments} />
      </section>

      <StatusMessage type="info" title={copy.limitsTitle} description={copy.limitsDescription} />
    </div>
  );
}
