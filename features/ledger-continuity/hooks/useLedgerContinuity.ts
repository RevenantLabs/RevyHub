"use client";
import { useCallback, useState } from "react";
import { parseLedgerContinuityInput } from "@/features/ledger-continuity/schema";
import { buildContinuityReport } from "@/features/ledger-continuity/lib/ledgerContinuity";
import type { ContinuityErrorCode, ContinuityReport, ValidationIssue } from "@/features/ledger-continuity/types";
export type LedgerContinuityState = { status: "idle" } | { status: "loading" } | { status: "error"; code: ContinuityErrorCode; detail?: ValidationIssue } | { status: "success"; result: ContinuityReport };
export function useLedgerContinuity() {
  const [state, setState] = useState<LedgerContinuityState>({ status: "idle" });
  const reset = useCallback(() => setState({ status: "idle" }), []);
  const rejectSeed = useCallback(() => setState({ status: "error", code: "seed_rejected" }), []);
  const rejectTooLarge = useCallback(() => setState({ status: "error", code: "too_large" }), []);
  const submit = useCallback(async (raw: string) => {
    setState({ status: "loading" });
    const parsed = parseLedgerContinuityInput(raw);
    if (!parsed.ok) { setState({ status: "error", code: parsed.code, detail: parsed.detail }); return parsed.code; }
    setState({ status: "success", result: buildContinuityReport(parsed.value) });
  }, []);
  return { state, reset, submit, rejectTooLarge, rejectSeed };
}
