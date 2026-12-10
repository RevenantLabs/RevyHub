"use client";

import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { CopyableValue } from "@/core/ui/CopyableValue";
import { DataList } from "@/core/ui/DataList";
import { Field } from "@/core/ui/Field";
import { Select } from "@/core/ui/Input";
import { DiagnosticEventRows } from "@/features/soroban-diagnostic-event-timeline/components/DiagnosticEventRows";
import { EvidenceOriginNotice } from "@/features/soroban-diagnostic-event-timeline/components/EvidenceOriginNotice";
import {
  copy,
  filterLabels,
} from "@/features/soroban-diagnostic-event-timeline/copy";
import type {
  DecodedDiagnosticEventRow,
  DiagnosticTimelineSummary,
  EventOriginFilter,
} from "@/features/soroban-diagnostic-event-timeline/types";

export function SorobanDiagnosticEventTimelineResult({
  summary,
  filter,
  onFilterChange,
  visibleEvents,
}: {
  summary: DiagnosticTimelineSummary;
  filter: EventOriginFilter;
  onFilterChange: (next: EventOriginFilter) => void;
  visibleEvents: readonly DecodedDiagnosticEventRow[];
}) {
  return (
    <div className="space-y-5">
      <Card>
        <CardHeader>
          <CardTitle>{copy.resultTitle}</CardTitle>
        </CardHeader>
        <DataList
          items={[
            { label: "Bundle source", value: summary.sourceKind },
            { label: "Total events", value: String(summary.totalEvents) },
            {
              label: "Committed contract events",
              value: String(summary.committedContractCount),
            },
            {
              label: "Diagnostic / simulation events",
              value: String(summary.diagnosticCount),
            },
            {
              label: "Failed calls / malformed",
              value: `${summary.failedCallCount} / ${summary.malformedCount}`,
            },
          ]}
        />
        <div className="mt-4">
          <CopyableValue
            label={copy.copySummaryLabel}
            value={JSON.stringify(summary, null, 2)}
          />
        </div>
      </Card>

      <EvidenceOriginNotice summary={summary} />

      <Field label={copy.filterLabel}>
        {({ inputId }) => (
          <Select
            id={inputId}
            value={filter}
            onChange={(e) =>
              onFilterChange(e.target.value as EventOriginFilter)
            }
          >
            {(
              [
                "all",
                "committed_contract",
                "diagnostic_only",
                "failed_context",
              ] as const
            ).map((option) => (
              <option key={option} value={option}>
                {filterLabels[option]}
              </option>
            ))}
          </Select>
        )}
      </Field>

      <DiagnosticEventRows events={visibleEvents} />
    </div>
  );
}
