import { Boxes } from "lucide-react";
import { EmptyState } from "@/core/ui/EmptyState";
import { copy } from "@/features/deployment-inventory/copy";

export function DeploymentInventoryEmptyState() {
  return (
    <EmptyState icon={Boxes} title={copy.emptyTitle} description={copy.emptyDescription} />
  );
}
