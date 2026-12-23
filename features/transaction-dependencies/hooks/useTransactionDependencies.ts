"use client";

import { useCallback, useRef, useState } from "react";
import { isErr } from "@/core/result/result";
import { mapTransactionDependencies } from "@/features/transaction-dependencies/lib/map";
import { readDraftFile } from "@/features/transaction-dependencies/lib/transactionDependencies.errors";
import type {
  DraftSource,
  TransactionDependenciesErrorCode,
  TransactionDependenciesResult,
  ValidationIssue
} from "@/features/transaction-dependencies/types";

export type TransactionDependenciesState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; result: TransactionDependenciesResult; source: DraftSource }
  | {
      status: "error";
      code: TransactionDependenciesErrorCode;
      issues?: ValidationIssue[];
    };

export function useTransactionDependencies() {
  const [state, setState] = useState<TransactionDependenciesState>({ status: "idle" });
  const submissionId = useRef(0);

  const evaluate = useCallback((id: number, raw: string, source: DraftSource) => {
    const mapped = mapTransactionDependencies(raw);
    if (id !== submissionId.current) return;

    if (isErr(mapped)) {
      setState({
        status: "error",
        code: mapped.code.code,
        ...(mapped.code.issues ? { issues: mapped.code.issues } : {})
      });
      return;
    }

    setState({ status: "success", result: mapped.value, source });
  }, []);

  const submitText = useCallback(
    (raw: string, source: DraftSource = { kind: "text" }) => {
      submissionId.current += 1;
      setState({ status: "loading" });
      evaluate(submissionId.current, raw, source);
    },
    [evaluate]
  );

  const submitFile = useCallback(
    async (file: File) => {
      submissionId.current += 1;
      const id = submissionId.current;
      setState({ status: "loading" });

      const read = await readDraftFile(file);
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
