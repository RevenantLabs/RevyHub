import { Users } from "lucide-react";
import { EmptyState } from "@/core/ui/EmptyState";
import { copy } from "@/features/recipient-readiness/copy";

export function RecipientReadinessEmptyState() {
  return (
    <EmptyState icon={Users} title={copy.emptyTitle} description={copy.emptyDescription} />
  );
}
