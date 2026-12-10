"use client";

import { Card } from "@/core/ui/Card";
import { SkeletonRows } from "@/core/ui/Skeleton";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { SorobanDiagnosticEventTimelineEmptyState } from "@/features/soroban-diagnostic-event-timeline/components/SorobanDiagnosticEventTimelineEmptyState";
import { SorobanDiagnosticEventTimelineForm } from "@/features/soroban-diagnostic-event-timeline/components/SorobanDiagnosticEventTimelineForm";
import { SorobanDiagnosticEventTimelineResult } from "@/features/soroban-diagnostic-event-timeline/components/SorobanDiagnosticEventTimelineResult";
import { errorCopy } from "@/features/soroban-diagnostic-event-timeline/copy";
import { useSorobanDiagnosticEventTimeline } from "@/features/soroban-diagnostic-event-timeline/hooks/useSorobanDiagnosticEventTimeline";

export function SorobanDiagnosticEventTimelinePanel() {
  const { state, filter, setFilter, visibleEvents, submit, redactions } =
    useSorobanDiagnosticEventTimeline();

  return (
    <div className="space-y-5">
      <Card>
        <SorobanDiagnosticEventTimelineForm
          key={redactions}
          onSubmit={submit}
          disabled={state.status === "loading"}
        />
      </Card>

      {state.status === "loading" ? (
        <Card>
          <SkeletonRows rows={4} />
        </Card>
      ) : null}

      {state.status === "error" ? (
        <StatusMessage
          type="error"
          title={errorCopy[state.code].title}
          description={errorCopy[state.code].description}
        />
      ) : null}

      {state.status === "success" ? (
        <SorobanDiagnosticEventTimelineResult
          summary={state.summary}
          filter={filter}
          onFilterChange={setFilter}
          visibleEvents={visibleEvents}
        />
      ) : null}

      {state.status === "idle" ? (
        <SorobanDiagnosticEventTimelineEmptyState />
      ) : null}
    </div>
  );
}
