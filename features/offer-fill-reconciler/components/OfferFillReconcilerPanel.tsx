"use client";

import { Card } from "@/core/ui/Card";
import { SkeletonRows } from "@/core/ui/Skeleton";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { OfferFillReconcilerEmptyState } from "@/features/offer-fill-reconciler/components/OfferFillReconcilerEmptyState";
import { OfferFillReconcilerForm } from "@/features/offer-fill-reconciler/components/OfferFillReconcilerForm";
import { OfferFillReconcilerResult } from "@/features/offer-fill-reconciler/components/OfferFillReconcilerResult";
import { errorCopy } from "@/features/offer-fill-reconciler/copy";
import { useOfferFillReconciler } from "@/features/offer-fill-reconciler/hooks/useOfferFillReconciler";

export function OfferFillReconcilerPanel() {
  const {
    state,
    filter,
    setFilter,
    visibleTimeline,
    submit,
    redactions,
  } = useOfferFillReconciler();

  return (
    <div className="space-y-5">
      <Card>
        <OfferFillReconcilerForm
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
        <OfferFillReconcilerResult
          result={state.result}
          filter={filter}
          onFilterChange={setFilter}
          visibleTimeline={visibleTimeline}
        />
      ) : null}

      {state.status === "idle" ? <OfferFillReconcilerEmptyState /> : null}
    </div>
  );
}
