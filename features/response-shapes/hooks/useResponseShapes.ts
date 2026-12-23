"use client";

import { useCallback, useRef, useState } from "react";
import { isErr } from "@/core/result/result";
import { buildResponseShapesReport } from "@/features/response-shapes/lib/responseShapes";
import type {
  ComparisonReport,
  RawResponseShapesInput,
  ResponseShapesErrorCode,
  ResponseShapesErrorDetail
} from "@/features/response-shapes/types";

export type ResponseShapesState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; report: ComparisonReport }
  | {
      status: "error";
      code: ResponseShapesErrorCode;
      detail?: ResponseShapesErrorDetail;
    };

/**
 * Parses the pasted bundle and builds the comparison in this browser.
 *
 * There is no network. A later submission or a reset invalidates an older
 * result so replaced input cannot keep the previous findings on screen.
 */
export function useResponseShapes() {
  const [state, setState] = useState<ResponseShapesState>({ status: "idle" });
  const submissionId = useRef(0);

  const submit = useCallback(async (raw: RawResponseShapesInput) => {
    submissionId.current += 1;
    const id = submissionId.current;
    const current = () => id === submissionId.current;

    setState({ status: "loading" });
    await Promise.resolve();
    if (!current()) return;

    const report = buildResponseShapesReport(raw);
    if (!current()) return;

    setState(
      isErr(report)
        ? { status: "error", code: report.code, detail: report.detail }
        : { status: "success", report: report.value }
    );
  }, []);

  const reset = useCallback(() => {
    submissionId.current += 1;
    setState({ status: "idle" });
  }, []);

  return { state, submit, reset };
}
