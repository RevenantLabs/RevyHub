import { Timer } from "lucide-react";
import { EmptyState } from "@/core/ui/EmptyState";
import { copy } from "@/features/settlement-delay/copy";

export function SettlementDelayEmptyState() {
  return (
    <EmptyState icon={Timer} title={copy.emptyTitle} description={copy.emptyDescription} />
  );
}
