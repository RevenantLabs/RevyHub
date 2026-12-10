"use client";

import { Card } from "@/core/ui/Card";
import { SkeletonRows } from "@/core/ui/Skeleton";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { TtlExtensionCostComparatorEmptyState } from "@/features/ttl-extension-cost-comparator/components/TtlExtensionCostComparatorEmptyState";
import { TtlExtensionCostComparatorForm } from "@/features/ttl-extension-cost-comparator/components/TtlExtensionCostComparatorForm";
import { TtlExtensionCostComparatorResult } from "@/features/ttl-extension-cost-comparator/components/TtlExtensionCostComparatorResult";
import { errorCopy } from "@/features/ttl-extension-cost-comparator/copy";
import { useTtlExtensionCostComparator } from "@/features/ttl-extension-cost-comparator/hooks/useTtlExtensionCostComparator";

export function TtlExtensionCostComparatorPanel() {
  const {
    state,
    filter,
    setFilter,
    visibleFootprintItems,
    submit,
    redactions,
  } = useTtlExtensionCostComparator();

  return (
    <div className="space-y-5">
      <Card>
        <TtlExtensionCostComparatorForm
          key={redactions}
          onSubmit={submit}
          disabled={state.status === "loading"}
        />
      </Card>

      {state.status === "loading" ? (
        <Card>
          <SkeletonRows rows={4} />
        </Card>
      ) : null}

      {state.status === "error" ? (
        <StatusMessage
          type="error"
          title={errorCopy[state.code].title}
          description={errorCopy[state.code].description}
        />
      ) : null}

      {state.status === "success" ? (
        <TtlExtensionCostComparatorResult
          result={state.result}
          filter={filter}
          onFilterChange={setFilter}
          visibleFootprintItems={visibleFootprintItems}
        />
      ) : null}

      {state.status === "idle" ? <TtlExtensionCostComparatorEmptyState /> : null}
    </div>
  );
}
