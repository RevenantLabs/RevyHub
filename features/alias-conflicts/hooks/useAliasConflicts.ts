"use client";
import { useCallback, useState } from "react";
import { parseAliasInput, type RawAliasInput } from "@/features/alias-conflicts/schema";
import { runAliasConflicts } from "@/features/alias-conflicts/lib/aliasConflicts";
import type { AliasErrorCode, AliasErrorDetail, AliasResult } from "@/features/alias-conflicts/types";

export type AliasState = { status: "idle" } | { status: "loading" } | { status: "success"; result: AliasResult } | { status: "error"; code: AliasErrorCode; detail?: AliasErrorDetail };
export function useAliasConflicts() {
  const [state, setState] = useState<AliasState>({ status: "idle" });
  const clear = useCallback(() => setState({ status: "idle" }), []);
  const submit = useCallback((raw: RawAliasInput) => {
    const parsed = parseAliasInput(raw);
    if (!parsed.ok) { setState({ status: "error", code: parsed.code, detail: parsed.detail }); return parsed.code; }
    setState({ status: "loading" });
    const result = runAliasConflicts(parsed.value);
    setState({ status: "success", result: result.value });
    return null;
  }, []);
  return { state, submit, clear };
}
