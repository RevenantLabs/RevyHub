"use client";

import { Card } from "@/core/ui/Card";
import { SkeletonRows } from "@/core/ui/Skeleton";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { copy, errorCopy } from "@/features/fee-payer-statement/copy";
import { FeePayerStatementEmptyState } from "@/features/fee-payer-statement/components/FeePayerStatementEmptyState";
import { FeePayerStatementForm } from "@/features/fee-payer-statement/components/FeePayerStatementForm";
import { FeePayerStatementResult } from "@/features/fee-payer-statement/components/FeePayerStatementResult";
import { useFeePayerStatement } from "@/features/fee-payer-statement/hooks/useFeePayerStatement";
import { describeError, formatIssue } from "@/features/fee-payer-statement/lib/format";

export function FeePayerStatementPanel() {
  const { state, submitText, submitFile, reset, redactions } = useFeePayerStatement();

  return (
    <div className="space-y-5" style={{ minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere" }}>
      <Card>
        <FeePayerStatementForm
          key={redactions}
          onSubmitText={submitText}
          onSubmitFile={submitFile}
          onReset={reset}
          busy={state.status === "loading"}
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
        <>
          <StatusMessage
            type="error"
            title={errorCopy[state.code].title}
            description={describeError(state.code, state.issues)}
          />
          {state.issues?.length ? (
            <Card>
              <h2 className="text-lg font-bold text-[#172033]">{copy.issuesTitle}</h2>
              <p className="mt-1 text-sm text-[#4e5c73]">{copy.issuesCaption}</p>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-[#172033]">
                {state.issues.map((issue) => (
                  <li key={`${issue.row}-${issue.field}-${issue.code}`}>{formatIssue(issue)}</li>
                ))}
              </ul>
            </Card>
          ) : null}
        </>
      ) : null}

      {state.status === "success" ? (
        <FeePayerStatementResult report={state.report} source={state.source} />
      ) : null}

      {state.status === "idle" ? <FeePayerStatementEmptyState /> : null}
    </div>
  );
}
