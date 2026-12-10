"use client";

import { StatusMessage } from "@/core/ui/StatusMessage";
import { copy } from "@/features/soroban-diagnostic-event-timeline/copy";
import type { DiagnosticTimelineSummary } from "@/features/soroban-diagnostic-event-timeline/types";

export function EvidenceOriginNotice({
  summary,
}: {
  summary: DiagnosticTimelineSummary;
}) {
  const hasGaps =
    summary.malformedCount > 0 ||
    summary.failedCallCount > 0 ||
    summary.depthTruncatedCount > 0 ||
    summary.sourceKind === "simulation_response";

  const details: string[] = [summary.provenanceNote];
  if (summary.failedCallCount > 0) {
    details.push(
      `${summary.failedCallCount} event(s) executed inside a failed contract call.`,
    );
  }
  if (summary.malformedCount > 0) {
    details.push(
      `${summary.malformedCount} event entry failed decoding and remained flagged inline.`,
    );
  }
  if (summary.depthTruncatedCount > 0) {
    details.push(
      `${summary.depthTruncatedCount} event(s) hit the ScVal display depth cap.`,
    );
  }

  return (
    <StatusMessage
      type={hasGaps ? "warning" : "info"}
      title={copy.noticeTitle}
      description={details.join(" ")}
    />
  );
}
