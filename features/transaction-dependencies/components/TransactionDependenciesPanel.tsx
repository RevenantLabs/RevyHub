"use client";

import { Card } from "@/core/ui/Card";
import { SkeletonRows } from "@/core/ui/Skeleton";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { copy, errorCopy } from "@/features/transaction-dependencies/copy";
import { SamplePanel } from "@/features/transaction-dependencies/components/SamplePanel";
import { TransactionDependenciesEmptyState } from "@/features/transaction-dependencies/components/TransactionDependenciesEmptyState";
import { TransactionDependenciesForm } from "@/features/transaction-dependencies/components/TransactionDependenciesForm";
import { TransactionDependenciesResult } from "@/features/transaction-dependencies/components/TransactionDependenciesResult";
import { useTransactionDependencies } from "@/features/transaction-dependencies/hooks/useTransactionDependencies";
import { formatIssue } from "@/features/transaction-dependencies/lib/format";

export function TransactionDependenciesPanel() {
  const { state, submitText, submitFile, reset } = useTransactionDependencies();
  const secretRejected = state.status === "error" && state.code === "secret_key";

  return (
    <div className="space-y-5" style={{ minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere" }}>
      <SamplePanel />

      <Card>
        <TransactionDependenciesForm
          onSubmitText={(value, fromSample) =>
            submitText(value, fromSample ? { kind: "sample" } : { kind: "text" })
          }
          onSubmitFile={submitFile}
          onReset={reset}
          busy={state.status === "loading"}
          secretRejected={secretRejected}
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

      {state.status === "error" ? (
        <div className="space-y-3">
          <StatusMessage
            type="error"
            title={errorCopy[state.code].title}
            description={errorCopy[state.code].description}
          />
          {state.issues?.length ? (
            <Card>
              <p className="mb-2 text-sm font-bold text-[#172033]">{copy.issuesTitle}</p>
              <ul className="list-disc space-y-1 pl-5 text-sm text-[#4e5c73]">
                {state.issues.map((issue) => (
                  <li key={`${issue.path}-${issue.code}`}>{formatIssue(issue)}</li>
                ))}
              </ul>
            </Card>
          ) : null}
        </div>
      ) : null}

      {state.status === "success" ? (
        <TransactionDependenciesResult result={state.result} source={state.source} />
      ) : null}

      {state.status === "idle" ? <TransactionDependenciesEmptyState /> : null}
    </div>
  );
}
