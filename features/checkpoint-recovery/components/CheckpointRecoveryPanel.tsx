"use client";
import { Card, StatusMessage } from "@/core/ui";
import { useCheckpointRecovery } from "../hooks/useCheckpointRecovery";
import { copy, errorCopy } from "../copy";
import { CheckpointRecoveryForm } from "./CheckpointRecoveryForm";
import { CheckpointRecoveryResult } from "./CheckpointRecoveryResult";
import { CheckpointRecoveryEmptyState } from "./CheckpointRecoveryEmptyState";
export function CheckpointRecoveryPanel() {
  const { state, submit, reset } = useCheckpointRecovery();
  return <div className="space-y-5"><p>{copy.description}</p><Card><CheckpointRecoveryForm onSubmit={submit} onEdit={reset} pending={state.status === "loading"} /></Card>
    {state.status === "idle" && <CheckpointRecoveryEmptyState />}
    {state.status === "loading" && <p role="status">{copy.loading}</p>}
    {state.status === "error" && <StatusMessage type="error" title={errorCopy[state.issue.code].title} description={`${state.issue.at}: ${errorCopy[state.issue.code].description}`} />}
    {state.status === "success" && <CheckpointRecoveryResult result={state.result} />}
  </div>;
}
