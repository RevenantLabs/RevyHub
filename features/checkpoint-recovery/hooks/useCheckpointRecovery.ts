"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { parseInput } from "../schema";
import { analyze } from "../lib/checkpointRecovery";
import { unexpectedFailure } from "../lib/checkpointRecovery.errors";
import type { Issue, Report } from "../types";
export type State = { status: "idle" } | { status: "loading" } | { status: "success"; result: Report } | { status: "error"; issue: Issue };
export function useCheckpointRecovery() {
  const [state, setState] = useState<State>({ status: "idle" });
  const generation = useRef(0);
  useEffect(() => () => { generation.current++; }, []);
  const reset = useCallback(() => { generation.current++; setState({ status: "idle" }); }, []);
  const submit = useCallback(async (raw: string) => {
    const id = ++generation.current;
    const parsed = parseInput(raw);
    if (!parsed.ok) { setState({ status: "error", issue: parsed.detail ?? { code: parsed.code, at: "input" } }); return; }
    setState({ status: "loading" });
    try {
      const result = await Promise.resolve(analyze(parsed.value));
      if (id !== generation.current) return;
      setState(result.ok ? { status: "success", result: result.value } : { status: "error", issue: { code: result.code, at: "input" } });
    } catch { if (id === generation.current) setState({ status: "error", issue: unexpectedFailure() }); }
  }, []);
  return { state, submit, reset };
}
