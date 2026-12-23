"use client";

import { Card } from "@/core/ui/Card";
import { SkeletonRows } from "@/core/ui/Skeleton";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { copy, errorCopy } from "@/features/storage-trends/copy";
import { fill } from "@/features/storage-trends/lib/format";
import { useStorageTrends } from "@/features/storage-trends/hooks/useStorageTrends";
import { StorageTrendsForm } from "@/features/storage-trends/components/StorageTrendsForm";
import { StorageTrendsResult } from "@/features/storage-trends/components/StorageTrendsResult";
import { StorageTrendsEmptyState } from "@/features/storage-trends/components/StorageTrendsEmptyState";

export function StorageTrendsPanel() {
  const { state, submit, submitFile, reset, redactions } = useStorageTrends();

  return (
    <div
      className="space-y-5"
      style={{
        width: "100%",
        maxWidth: "100%",
        minWidth: 0,
        overflowX: "hidden",
        contain: "inline-size"
      }}
    >
      <Card>
        <StorageTrendsForm
          key={redactions}
          onSubmit={submit}
          onSubmitFile={submitFile}
          onReset={reset}
          pending={state.status === "loading"}
          invalid={state.status === "error"}
        />
      </Card>

      {state.status === "loading" ? (
        <Card>
          <StatusMessage type="info" title={copy.loadingTitle} description={copy.loadingDescription} />
          <SkeletonRows rows={4} className="mt-4" />
        </Card>
      ) : null}

      {state.status === "error" ? (
        <StatusMessage
          type="error"
          title={errorCopy[state.code].title}
          description={
            state.detail?.path
              ? `${errorCopy[state.code].description} ${fill("Check {path}.", { path: state.detail.path })}`
              : errorCopy[state.code].description
          }
        />
      ) : null}

      {state.status === "success" ? <StorageTrendsResult report={state.report} /> : null}

      {state.status === "idle" ? <StorageTrendsEmptyState /> : null}
    </div>
  );
}
