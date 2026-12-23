import { History } from "lucide-react";
import { EmptyState } from "@/core/ui/EmptyState";
import { copy } from "@/features/metadata-history/copy";

export function MetadataHistoryEmptyState() {
  return (
    <EmptyState icon={History} title={copy.emptyTitle} description={copy.emptyDescription} />
  );
}
