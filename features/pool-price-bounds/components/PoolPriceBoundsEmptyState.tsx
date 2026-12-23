import { Scale } from "lucide-react";
import { EmptyState } from "@/core/ui/EmptyState";
import { copy } from "@/features/pool-price-bounds/copy";

export function PoolPriceBoundsEmptyState() {
  return (
    <EmptyState icon={Scale} title={copy.emptyTitle} description={copy.emptyDescription} />
  );
}
