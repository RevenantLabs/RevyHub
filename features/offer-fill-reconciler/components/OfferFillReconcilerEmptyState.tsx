"use client";

import { GitMerge } from "lucide-react";
import { EmptyState } from "@/core/ui/EmptyState";
import { copy } from "@/features/offer-fill-reconciler/copy";

export function OfferFillReconcilerEmptyState() {
  return (
    <EmptyState
      icon={GitMerge}
      title={copy.emptyTitle}
      description={copy.emptyDescription}
    />
  );
}
