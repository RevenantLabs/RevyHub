"use client";

import { useCallback, useRef, useState } from "react";
import { isErr } from "@/core/result/result";
import { readReadinessFile } from "@/features/recipient-readiness/lib/recipientReadiness.errors";
import { runRecipientReadiness } from "@/features/recipient-readiness/lib/recipientReadiness";
import { parseRecipientReadinessInput } from "@/features/recipient-readiness/schema";
import type {
  ReadinessReport,
  ReadinessSource,
  RecipientReadinessErrorCode,
  ValidationIssue
} from "@/features/recipient-readiness/types";

export type RecipientReadinessState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; report: ReadinessReport; source: ReadinessSource }
  | { status: "error"; code: RecipientReadinessErrorCode; issues: ValidationIssue[] };

export function useRecipientReadiness() {
  const [state, setState] = useState<RecipientReadinessState>({ status: "idle" });
  const submissionId = useRef(0);

  const evaluate = useCallback((id: number, raw: string, source: ReadinessSource) => {
    const parsed = parseRecipientReadinessInput(raw);

    if (isErr(parsed)) {
      if (id === submissionId.current) {
        setState({
          status: "error",
          code: parsed.code,
          issues: parsed.detail ?? []
        });
      }
      return;
    }

    const report = runRecipientReadiness(parsed.value);
    if (id !== submissionId.current) return;

    if (isErr(report)) {
      setState({ status: "error", code: report.code, issues: [] });
      return;
    }

    setState({ status: "success", report: report.value, source });
  }, []);

  const submitText = useCallback(
    (raw: string) => {
      submissionId.current += 1;
      const id = submissionId.current;
      setState({ status: "loading" });
      queueMicrotask(() => evaluate(id, raw, { kind: "text" }));
    },
    [evaluate]
  );

  const submitFile = useCallback(
    async (file: File) => {
      submissionId.current += 1;
      const id = submissionId.current;
      setState({ status: "loading" });

      const read = await readReadinessFile(file);
      if (id !== submissionId.current) return;

      if (isErr(read)) {
        setState({ status: "error", code: read.code, issues: [{ code: read.code, field: "file" }] });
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
