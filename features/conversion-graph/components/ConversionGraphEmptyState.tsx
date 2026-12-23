import { GitBranch } from "lucide-react";
import { EmptyState } from "@/core/ui/EmptyState";
import { copy } from "@/features/conversion-graph/copy";

export function ConversionGraphEmptyState() {
  return (
    <EmptyState icon={GitBranch} title={copy.emptyTitle} description={copy.emptyDescription} />
  );
}
