"use client";
import { Card } from "@/core/ui/Card";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { AliasConflictsForm } from "@/features/alias-conflicts/components/AliasConflictsForm";
import { AliasConflictsResult } from "@/features/alias-conflicts/components/AliasConflictsResult";
import { AliasConflictsEmptyState } from "@/features/alias-conflicts/components/AliasConflictsEmptyState";
import { copy, errorCopy } from "@/features/alias-conflicts/copy";
import { useAliasConflicts } from "@/features/alias-conflicts/hooks/useAliasConflicts";
import { formatAliasError } from "@/features/alias-conflicts/lib/aliasConflicts.errors";

export function AliasConflictsPanel() {
  const { state, submit, clear } = useAliasConflicts();
  return <div className="space-y-5">
    <Card><AliasConflictsForm onSubmit={submit} onChange={clear} pending={state.status === "loading"} error={state.status === "error" ? state : undefined} /></Card>
    {state.status === "loading" ? <Card>{copy.working}</Card> : null}
    {state.status === "error" ? <div id="alias-error"><StatusMessage type="error" title={errorCopy[state.code].title} description={formatAliasError(state.code, state.detail)} /></div> : null}
    {state.status === "success" ? <AliasConflictsResult result={state.result} /> : null}
    {state.status === "idle" ? <AliasConflictsEmptyState /> : null}
  </div>;
}
