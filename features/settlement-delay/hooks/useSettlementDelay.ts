"use client";

import { useCallback, useRef, useState } from "react";
import { isErr } from "@/core/result/result";
import { readJsonFile } from "@/features/settlement-delay/lib/settlementDelay.errors";
import { runSettlementDelay } from "@/features/settlement-delay/lib/settlementDelay";
import { parseSettlementDelayInput } from "@/features/settlement-delay/schema";
import type {
  SettlementDelayErrorCode,
  SettlementDelayReport,
  SettlementDelaySource,
  ValidationIssue
} from "@/features/settlement-delay/types";

export type SettlementDelayState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; report: SettlementDelayReport; source: SettlementDelaySource }
  | { status: "error"; code: SettlementDelayErrorCode; detail?: ValidationIssue[] };

export function useSettlementDelay() {
  const [state, setState] = useState<SettlementDelayState>({ status: "idle" });

  /**
   * Identifies the submission currently allowed to write state.
   *
   * Reading a file is asynchronous, so a second submission can start while the
   * first is still reading. Every write checks its own id.
   */
  const submissionId = useRef(0);

  const evaluate = useCallback((id: number, json: string, source: SettlementDelaySource) => {
    const parsed = parseSettlementDelayInput(json);

    if (isErr(parsed)) {
      if (id === submissionId.current) {
        setState({
          status: "error",
          code: parsed.code,
          ...(Array.isArray(parsed.detail) ? { detail: parsed.detail } : {})
        });
      }
      return;
    }

    const report = runSettlementDelay(parsed.value);

    if (id !== submissionId.current) return;

    if (isErr(report)) {
      setState({ status: "error", code: report.code });
      return;
    }

    setState({ status: "success", report: report.value, source });
  }, []);

  const submitText = useCallback(
    (raw: string, source: SettlementDelaySource = { kind: "text" }) => {
      submissionId.current += 1;
      evaluate(submissionId.current, raw, source);
    },
    [evaluate]
  );

  const submitFile = useCallback(
    async (file: File) => {
      submissionId.current += 1;
      const id = submissionId.current;

      setState({ status: "loading" });

      const read = await readJsonFile(file);

      if (id !== submissionId.current) return;

      if (isErr(read)) {
        setState({ status: "error", code: read.code });
        return;
      }

      evaluate(id, read.value, { kind: "file", name: file.name });
    },
    [evaluate]
  );

  const reset = useCallback(() => {
    submissionId.current += 1;
    setState({ status: "idle" });
  }, []);

  return { state, submitText, submitFile, reset };
}
