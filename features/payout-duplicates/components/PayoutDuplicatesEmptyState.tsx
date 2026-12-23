import { CopyCheck } from "lucide-react";
import { EmptyState } from "@/core/ui/EmptyState";
import { copy } from "@/features/payout-duplicates/copy";

export function PayoutDuplicatesEmptyState() {
  return (
    <EmptyState icon={CopyCheck} title={copy.emptyTitle} description={copy.emptyDescription} />
  );
}
