import { GitCompareArrows } from "lucide-react";
import { EmptyState } from "@/core/ui/EmptyState";
import { copy } from "@/features/return-value-diff/copy";

export function ReturnValueDiffEmptyState() {
  return (
    <EmptyState
      icon={GitCompareArrows}
      title={copy.emptyTitle}
      description={copy.emptyDescription}
    />
  );
}
