"use client";

import { useCallback, useRef, useState } from "react";
import { isErr } from "@/core/result/result";
import { parseReturnValueInput } from "@/features/return-value-diff/schema";
import { compareReturnValues } from "@/features/return-value-diff/lib/returnValueDiff";
import type {
  RawReturnValueInput,
  ReturnValueDiffErrorCode,
  ReturnValueDiffErrorDetail,
  ReturnValueReport
} from "@/features/return-value-diff/types";

export type ReturnValueDiffState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; report: ReturnValueReport }
  | {
      status: "error";
      code: ReturnValueDiffErrorCode;
      detail?: ReturnValueDiffErrorDetail;
    };

/**
 * Decode and compare both pastes in this browser.
 *
 * There is no network. A later submission increments the generation so an
 * obsolete decode cannot overwrite a newer result, and reset returns to idle
 * without keeping the previous report.
 */
export function useReturnValueDiff() {
  const [state, setState] = useState<ReturnValueDiffState>({ status: "idle" });
  const [redactions, setRedactions] = useState(0);
  const generation = useRef(0);

  const submit = useCallback(async (raw: RawReturnValueInput) => {
    generation.current += 1;
    const id = generation.current;
    const current = () => id === generation.current;

    const bounded = parseReturnValueInput(raw);
    if (isErr(bounded)) {
      if (bounded.code === "secret_key") setRedactions((count) => count + 1);
      setState({ status: "error", code: bounded.code, detail: bounded.detail });
      return;
    }

    setState({ status: "loading" });
    await Promise.resolve();
    if (!current()) return;

    const result = compareReturnValues(bounded.value);
    if (!current()) return;

    if (isErr(result)) {
      if (result.code === "secret_key") setRedactions((count) => count + 1);
      setState({ status: "error", code: result.code, detail: result.detail });
      return;
    }

    setState({ status: "success", report: result.value });
  }, []);

  const reset = useCallback(() => {
    generation.current += 1;
    setState({ status: "idle" });
  }, []);

  return { state, submit, reset, redactions };
}
