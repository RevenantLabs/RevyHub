import { GitBranch } from "lucide-react";
import { EmptyState } from "@/core/ui/EmptyState";
import { copy } from "@/features/sponsorship-chain/copy";
export function SponsorshipChainEmptyState() {
  return <EmptyState icon={GitBranch} title={copy.emptyTitle} description={copy.emptyDescription} />;
}
