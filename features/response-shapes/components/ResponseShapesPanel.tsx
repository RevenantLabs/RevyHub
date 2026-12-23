"use client";

import { Card } from "@/core/ui/Card";
import { SkeletonRows } from "@/core/ui/Skeleton";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { copy, errorCopy, errorTitleFor } from "@/features/response-shapes/copy";
import { ResponseShapesEmptyState } from "@/features/response-shapes/components/ResponseShapesEmptyState";
import { ResponseShapesForm } from "@/features/response-shapes/components/ResponseShapesForm";
import { ResponseShapesResult } from "@/features/response-shapes/components/ResponseShapesResult";
import { useResponseShapes } from "@/features/response-shapes/hooks/useResponseShapes";
import { formatErrorReference } from "@/features/response-shapes/lib/format";

export function ResponseShapesPanel() {
  const { state, submit, reset } = useResponseShapes();
  const reference = state.status === "error" ? formatErrorReference(state.detail) : "";

  return (
    <div className="space-y-5">
      <Card>
        <ResponseShapesForm
          onSubmit={submit}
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
          title={errorTitleFor(state.code, reference)}
          description={errorCopy[state.code].description}
        />
      ) : null}

      {state.status === "success" ? <ResponseShapesResult report={state.report} /> : null}

      {state.status === "idle" ? <ResponseShapesEmptyState /> : null}
    </div>
  );
}
