"use client";

import { useCallback, useRef, useState } from "react";
import { isErr } from "@/core/result/result";
import { parseStorageTrendsInput, validateExportFile } from "@/features/storage-trends/schema";
import { analyzeStorageTrends } from "@/features/storage-trends/lib/storageTrends";
import { readExportFile } from "@/features/storage-trends/lib/storageTrends.errors";
import type {
  StorageTrendsErrorCode,
  StorageTrendsErrorDetail,
  StorageTrendsReport
} from "@/features/storage-trends/types";

export type StorageTrendsState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; report: StorageTrendsReport }
  | { status: "error"; code: StorageTrendsErrorCode; detail?: StorageTrendsErrorDetail };

/**
 * Analyses a pasted or loaded export in this browser.
 *
 * A second submission invalidates the first so an obsolete file read cannot
 * overwrite a newer result. Reset returns to idle and drops the last report.
 */
export function useStorageTrends() {
  const [state, setState] = useState<StorageTrendsState>({ status: "idle" });
  const [redactions, setRedactions] = useState(0);
  const submissionId = useRef(0);

  const applyText = useCallback((raw: string, id: number) => {
    const parsed = parseStorageTrendsInput(raw);
    if (isErr(parsed)) {
      if (id === submissionId.current) {
        if (parsed.code === "secret_rejected") setRedactions((count) => count + 1);
        setState({ status: "error", code: parsed.code, detail: parsed.detail });
      }
      return;
    }

    const report = analyzeStorageTrends(parsed.value);
    if (id !== submissionId.current) return;
    setState(
      report.ok
        ? { status: "success", report: report.value }
        : { status: "error", code: report.code, detail: report.detail }
    );
  }, []);

  const submit = useCallback(
    async (raw: string) => {
      submissionId.current += 1;
      const id = submissionId.current;
      setState({ status: "loading" });
      await Promise.resolve();
      if (id !== submissionId.current) return;
      applyText(raw, id);
    },
    [applyText]
  );

  const submitFile = useCallback(async (file: File | null) => {
    submissionId.current += 1;
    const id = submissionId.current;
    const validated = validateExportFile(file);
    if (isErr(validated)) {
      setState({ status: "error", code: validated.code, detail: validated.detail });
      return;
    }

    setState({ status: "loading" });
    const read = await readExportFile(validated.value.file);
    if (id !== submissionId.current) return;
    if (isErr(read)) {
      setState({ status: "error", code: read.code, detail: read.detail });
      return;
    }
    applyText(read.value, id);
  }, [applyText]);

  const reset = useCallback(() => {
    submissionId.current += 1;
    setState({ status: "idle" });
  }, []);

  return { state, submit, submitFile, reset, redactions };
}
