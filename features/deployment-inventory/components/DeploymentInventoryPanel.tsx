"use client";

import { Card } from "@/core/ui/Card";
import { SkeletonRows } from "@/core/ui/Skeleton";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { copy, errorCopy, errorDescription } from "@/features/deployment-inventory/copy";
import { DeploymentInventoryEmptyState } from "@/features/deployment-inventory/components/DeploymentInventoryEmptyState";
import { DeploymentInventoryForm } from "@/features/deployment-inventory/components/DeploymentInventoryForm";
import { DeploymentInventoryResult } from "@/features/deployment-inventory/components/DeploymentInventoryResult";
import { SampleNotes } from "@/features/deployment-inventory/components/SampleNotes";
import { useDeploymentInventory } from "@/features/deployment-inventory/hooks/useDeploymentInventory";
import { formatLocation } from "@/features/deployment-inventory/lib/format";

export function DeploymentInventoryPanel() {
  const { state, submitText, submitFile, reset } = useDeploymentInventory();

  return (
    <div className="space-y-5">
      <Card>
        <SampleNotes />
        <DeploymentInventoryForm
          onSubmitText={(value, fromSample) => submitText(value, fromSample ? { kind: "sample" } : { kind: "text" })}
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
          description={errorDescription(state.code, formatLocation(state.detail))}
        />
      ) : null}

      {state.status === "success" ? (
        <DeploymentInventoryResult report={state.report} source={state.source} />
      ) : null}

      {state.status === "idle" ? <DeploymentInventoryEmptyState /> : null}
    </div>
  );
}
