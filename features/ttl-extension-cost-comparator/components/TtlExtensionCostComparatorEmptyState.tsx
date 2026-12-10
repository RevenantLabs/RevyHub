"use client";

import { Gauge } from "lucide-react";
import { EmptyState } from "@/core/ui/EmptyState";
import { copy } from "@/features/ttl-extension-cost-comparator/copy";

export function TtlExtensionCostComparatorEmptyState() {
  return (
    <EmptyState
      icon={Gauge}
      title={copy.emptyTitle}
      description={copy.emptyDescription}
    />
  );
}
