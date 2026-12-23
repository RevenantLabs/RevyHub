"use client";

import { useState } from "react";
import { Card } from "@/core/ui/Card";
import { SkeletonRows } from "@/core/ui/Skeleton";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { errorTitleFor } from "@/features/return-value-diff/copy";
import { copy } from "@/features/return-value-diff/copy";
import { useReturnValueDiff } from "@/features/return-value-diff/hooks/useReturnValueDiff";
import { ReturnValueDiffForm } from "@/features/return-value-diff/components/ReturnValueDiffForm";
import { ReturnValueDiffResult } from "@/features/return-value-diff/components/ReturnValueDiffResult";
import { ReturnValueDiffEmptyState } from "@/features/return-value-diff/components/ReturnValueDiffEmptyState";

export function ReturnValueDiffPanel() {
  const { state, submit, reset, redactions } = useReturnValueDiff();
  const [resetNonce, setResetNonce] = useState(0);

  function handleReset() {
    reset();
    setResetNonce((count) => count + 1);
  }

  const fieldError = state.status === "error";

  return (
    <div className="space-y-5">
      <Card>
        <ReturnValueDiffForm
          key={`${redactions}-${resetNonce}`}
          onSubmit={submit}
          onReset={handleReset}
          pending={state.status === "loading"}
          errorCode={fieldError ? state.code : undefined}
          errorDetail={fieldError ? state.detail : undefined}
        />
      </Card>

      {state.status === "loading" ? (
        <Card>
          <StatusMessage
            type="info"
            title={copy.loadingTitle}
            description={copy.loadingDescription}
          />
          <SkeletonRows rows={4} className="mt-4" />
        </Card>
      ) : null}

      {/* Field errors already use role="alert"; only announce errors without a field here. */}
      {state.status === "error" && !state.detail ? (
        <StatusMessage type="error" title={errorTitleFor(state.code, state.detail)} />
      ) : null}

      {state.status === "success" ? <ReturnValueDiffResult report={state.report} /> : null}

      {state.status === "idle" ? <ReturnValueDiffEmptyState /> : null}
    </div>
  );
}
