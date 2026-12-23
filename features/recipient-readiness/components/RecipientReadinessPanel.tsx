"use client";

import { Card, CardDescription, CardHeader, CardTitle } from "@/core/ui/Card";
import { RecipientReadinessEmptyState } from "@/features/recipient-readiness/components/RecipientReadinessEmptyState";
import { RecipientReadinessError } from "@/features/recipient-readiness/components/RecipientReadinessError";
import { RecipientReadinessForm } from "@/features/recipient-readiness/components/RecipientReadinessForm";
import { RecipientReadinessLoading } from "@/features/recipient-readiness/components/RecipientReadinessLoading";
import { RecipientReadinessResult } from "@/features/recipient-readiness/components/RecipientReadinessResult";
import { copy } from "@/features/recipient-readiness/copy";
import { useRecipientReadiness } from "@/features/recipient-readiness/hooks/useRecipientReadiness";

export function RecipientReadinessPanel() {
  const { state, submitText, submitFile, reset } = useRecipientReadiness();

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader>
          <CardTitle>{copy.sampleNoteTitle}</CardTitle>
          <CardDescription>{copy.sampleNote}</CardDescription>
        </CardHeader>
        <RecipientReadinessForm
          onSubmitText={submitText}
          onSubmitFile={submitFile}
          onReset={reset}
          busy={state.status === "loading"}
          invalid={state.status === "error"}
        />
      </Card>

      {state.status === "loading" ? <RecipientReadinessLoading /> : null}

      {state.status === "error" ? (
        <RecipientReadinessError code={state.code} issues={state.issues} />
      ) : null}

      {state.status === "success" ? (
        <RecipientReadinessResult report={state.report} source={state.source} />
      ) : null}

      {state.status === "idle" ? <RecipientReadinessEmptyState /> : null}
    </div>
  );
}
