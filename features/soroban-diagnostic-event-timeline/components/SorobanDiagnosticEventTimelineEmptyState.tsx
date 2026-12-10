"use client";

import { Activity } from "lucide-react";
import { EmptyState } from "@/core/ui/EmptyState";
import { copy } from "@/features/soroban-diagnostic-event-timeline/copy";

export function SorobanDiagnosticEventTimelineEmptyState() {
  return (
    <EmptyState
      icon={Activity}
      title={copy.emptyTitle}
      description={copy.emptyDescription}
    />
  );
}
