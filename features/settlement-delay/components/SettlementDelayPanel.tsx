"use client";

import { Card } from "@/core/ui/Card";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { copy, errorCopy } from "@/features/settlement-delay/copy";
import { SettlementDelayEmptyState } from "@/features/settlement-delay/components/SettlementDelayEmptyState";
import { SettlementDelayForm } from "@/features/settlement-delay/components/SettlementDelayForm";
import { SettlementDelayLoading } from "@/features/settlement-delay/components/SettlementDelayLoading";
import { SettlementDelayResult } from "@/features/settlement-delay/components/SettlementDelayResult";
import { annotatedSampleJson } from "@/features/settlement-delay/fixtures/annotated-sample.fixture";
import { useSettlementDelay } from "@/features/settlement-delay/hooks/useSettlementDelay";
import { describeError } from "@/features/settlement-delay/lib/format";

export function SettlementDelayPanel() {
  const { state, submitText, submitFile, reset } = useSettlementDelay();

  return (
    <div className="space-y-5" style={{ minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere" }}>
      <Card>
        <p className="mb-2 text-sm font-bold text-[#172033]">{copy.sampleTitle}</p>
        <p className="mb-4 text-sm leading-6 text-[#4e5c73]">{copy.sampleDescription}</p>
        <p className="mb-4 text-sm leading-6 text-[#4e5c73]">{copy.sampleExpectedBody}</p>
        <SettlementDelayForm
          onSubmitText={(value, source) =>
            submitText(value, source === "sample" ? { kind: "sample" } : { kind: "text" })
          }
          onSubmitFile={submitFile}
          onLoadSample={() => undefined}
          onReset={reset}
          busy={state.status === "loading"}
          sampleText={annotatedSampleJson}
        />
      </Card>

      {state.status === "loading" ? <SettlementDelayLoading /> : null}

      {state.status === "error" ? (
        <StatusMessage
          type={state.code === "secret_key_rejected" ? "warning" : "error"}
          title={errorCopy[state.code].title}
          description={describeError(state.code, state.detail)}
        />
      ) : null}

      {state.status === "success" ? (
        <SettlementDelayResult report={state.report} source={state.source} />
      ) : null}

      {state.status === "idle" ? <SettlementDelayEmptyState /> : null}
    </div>
  );
}
