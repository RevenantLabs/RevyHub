"use client";
import { useState } from "react";
import { Card } from "@/core/ui/Card";
import { copy } from "@/features/ledger-continuity/copy";
import { LedgerContinuityForm } from "@/features/ledger-continuity/components/LedgerContinuityForm";
import { LedgerContinuityEmptyState } from "@/features/ledger-continuity/components/LedgerContinuityEmptyState";
import { LedgerContinuityResult } from "@/features/ledger-continuity/components/LedgerContinuityResult";
import { containsSeedLike, parseLedgerContinuityInput } from "@/features/ledger-continuity/schema";
import { useLedgerContinuity } from "@/features/ledger-continuity/hooks/useLedgerContinuity";
import { describeValidationError } from "@/features/ledger-continuity/lib/ledgerContinuity.errors";
export function LedgerContinuityPanel() {
  const [raw, setInput] = useState("");
  const [readError, setReadError] = useState(false);
  const { state, reset, submit, rejectTooLarge, rejectSeed } = useLedgerContinuity();
  function setRaw(value: string) {
    const parsed = value.includes("\\u") ? parseLedgerContinuityInput(value) : null;
    if (containsSeedLike(value) || (parsed && !parsed.ok && parsed.code === "seed_rejected")) {
      setInput(""); setReadError(false); rejectSeed(); return;
    }
    setInput(value); setReadError(false); reset();
  }
  return <div className="space-y-5">
    <Card><LedgerContinuityForm raw={raw} setRaw={setRaw} onSubmit={() => { setReadError(false); void submit(raw).then((code) => { if (code === "seed_rejected") setInput(""); }); }} onReset={() => { setReadError(false); reset(); }} onTooLarge={rejectTooLarge} onReadError={() => setReadError(true)} pending={state.status === "loading"} error={readError ? copy.readError : state.status === "error" ? describeValidationError(state.code, state.detail) : undefined} /></Card>
    {state.status === "loading" && <Card role="status">{copy.loading}</Card>}
    {state.status === "idle" && <LedgerContinuityEmptyState />}
    {state.status === "success" && <LedgerContinuityResult result={state.result} />}
  </div>;
}
