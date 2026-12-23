import { GitBranch } from "lucide-react";
import { EmptyState } from "@/core/ui/EmptyState";
import { copy } from "@/features/transaction-dependencies/copy";

export function TransactionDependenciesEmptyState() {
  return (
    <EmptyState icon={GitBranch} title={copy.emptyTitle} description={copy.emptyDescription} />
  );
}
