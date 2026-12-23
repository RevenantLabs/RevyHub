"use client";

import { useCallback, useRef, useState } from "react";
import { isErr } from "@/core/result/result";
import { readStatementFile } from "@/features/fee-payer-statement/lib/feePayerStatement.errors";
import { runFeePayerStatement } from "@/features/fee-payer-statement/lib/feePayerStatement";
import { parseFeePayerStatementInput } from "@/features/fee-payer-statement/schema";
import type {
  FeePayerStatementErrorCode,
  FeePayerStatementReport,
  StatementSource,
  ValidationIssue
} from "@/features/fee-payer-statement/types";

export type FeePayerStatementState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; report: FeePayerStatementReport; source: StatementSource }
  | {
      status: "error";
      code: FeePayerStatementErrorCode;
      issues?: ValidationIssue[];
    };

export function useFeePayerStatement() {
  const [state, setState] = useState<FeePayerStatementState>({ status: "idle" });
  const [redactions, setRedactions] = useState(0);
  const submissionId = useRef(0);

  const evaluate = useCallback((id: number, raw: string, source: StatementSource) => {
    const parsed = parseFeePayerStatementInput(raw);

    if (isErr(parsed)) {
      if (id !== submissionId.current) return;
      if (parsed.code === "secret_key") setRedactions((count) => count + 1);
      setState({ status: "error", code: parsed.code });
      return;
    }

    const report = runFeePayerStatement(parsed.value);
    if (id !== submissionId.current) return;

    if (isErr(report)) {
      const secretRow = report.detail?.some((issue) => issue.code === "secret_key_field");
      if (secretRow) setRedactions((count) => count + 1);
      setState({
        status: "error",
        code: report.code,
        ...(report.detail ? { issues: report.detail } : {})
      });
      return;
    }

    setState({ status: "success", report: report.value, source });
  }, []);

  const submitText = useCallback(
    (raw: string) => {
      submissionId.current += 1;
      setState({ status: "loading" });
      evaluate(submissionId.current, raw, { kind: "text" });
    },
    [evaluate]
  );

  const submitFile = useCallback(
    async (file: File) => {
      submissionId.current += 1;
      const id = submissionId.current;
      setState({ status: "loading" });

      const read = await readStatementFile(file);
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

  return { state, submitText, submitFile, reset, redactions };
}
