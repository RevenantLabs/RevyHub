"use client";

import { Card } from "@/core/ui/Card";
import { SkeletonRows } from "@/core/ui/Skeleton";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { SorobanStorageKeyCollisionAuditorEmptyState } from "@/features/soroban-storage-key-collision-auditor/components/SorobanStorageKeyCollisionAuditorEmptyState";
import { SorobanStorageKeyCollisionAuditorForm } from "@/features/soroban-storage-key-collision-auditor/components/SorobanStorageKeyCollisionAuditorForm";
import { SorobanStorageKeyCollisionAuditorResult } from "@/features/soroban-storage-key-collision-auditor/components/SorobanStorageKeyCollisionAuditorResult";
import { errorCopy } from "@/features/soroban-storage-key-collision-auditor/copy";
import { useSorobanStorageKeyCollisionAuditor } from "@/features/soroban-storage-key-collision-auditor/hooks/useSorobanStorageKeyCollisionAuditor";

export function SorobanStorageKeyCollisionAuditorPanel() {
  const {
    state,
    filter,
    setFilter,
    visibleGroups,
    submit,
    redactions,
  } = useSorobanStorageKeyCollisionAuditor();

  return (
    <div className="space-y-5">
      <Card>
        <SorobanStorageKeyCollisionAuditorForm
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
        <SorobanStorageKeyCollisionAuditorResult
          result={state.result}
          filter={filter}
          onFilterChange={setFilter}
          visibleGroups={visibleGroups}
        />
      ) : null}

      {state.status === "idle" ? (
        <SorobanStorageKeyCollisionAuditorEmptyState />
      ) : null}
    </div>
  );
}
