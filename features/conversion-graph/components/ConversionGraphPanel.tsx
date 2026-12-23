"use client";

import { Card } from "@/core/ui/Card";
import { ConversionGraphEmptyState } from "@/features/conversion-graph/components/ConversionGraphEmptyState";
import { ConversionGraphForm } from "@/features/conversion-graph/components/ConversionGraphForm";
import { ConversionGraphResult } from "@/features/conversion-graph/components/ConversionGraphResult";
import { copy } from "@/features/conversion-graph/copy";
import { useConversionGraph } from "@/features/conversion-graph/hooks/useConversionGraph";

export function ConversionGraphPanel() {
  const { state, submit, submitFile, reset } = useConversionGraph();

  return (
    <div className="space-y-5">
      <p className="text-sm leading-6 text-[#4e5c73]">{copy.description}</p>
      <Card>
        <ConversionGraphForm
          onSubmit={submit}
          onSubmitFile={submitFile}
          onEdit={reset}
          pending={state.status === "loading"}
          errorCode={state.status === "error" ? state.code : null}
          errorDetail={state.status === "error" ? state.detail : undefined}
        />
      </Card>

      {state.status === "loading" ? <p role="status">{copy.loading}</p> : null}
      {state.status === "success" ? <ConversionGraphResult result={state.result} /> : null}
      {state.status === "idle" ? <ConversionGraphEmptyState /> : null}
    </div>
  );
}
