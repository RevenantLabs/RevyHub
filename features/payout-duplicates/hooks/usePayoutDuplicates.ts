"use client";

import { useCallback, useRef, useState } from "react";
import { isErr } from "@/core/result/result";
import { toPayoutDuplicatesFailure } from "@/features/payout-duplicates/lib/payoutDuplicates.errors";
import { runPayoutDuplicates } from "@/features/payout-duplicates/lib/payoutDuplicates";
import { parsePayoutDuplicatesInput } from "@/features/payout-duplicates/schema";
import type { ReviewFailure, ReviewResult } from "@/features/payout-duplicates/types";

export type PayoutDuplicatesState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; result: ReviewResult }
  | { status: "empty"; failure: ReviewFailure }
  | { status: "incomplete"; failure: ReviewFailure }
  | { status: "error"; failure: ReviewFailure };

const IDLE: PayoutDuplicatesState = { status: "idle" };

function failureFrom(
  code: ReviewFailure["code"],
  detail: ReviewFailure | undefined
): ReviewFailure {
  return detail ?? { code, issues: [{ path: "document", code }] };
}

export function usePayoutDuplicates() {
  const [state, setState] = useState<PayoutDuplicatesState>(IDLE);
  const [redactions, setRedactions] = useState(0);
  const generation = useRef(0);

  const submit = useCallback(async (raw: string) => {
    const current = ++generation.current;
    setState({ status: "loading" });
    await Promise.resolve();
    if (current !== generation.current) return;

    try {
      const parsed = parsePayoutDuplicatesInput(raw);
      if (isErr(parsed)) {
        const failure = failureFrom(parsed.code, parsed.detail);
        if (parsed.code === "secret_key_rejected") {
          setRedactions((count) => count + 1);
        }
        if (current !== generation.current) return;
        if (parsed.code === "empty_result") {
          setState({ status: "empty", failure });
          return;
        }
        if (parsed.code === "incomplete_evidence") {
          setState({ status: "incomplete", failure });
          return;
        }
        setState({ status: "error", failure });
        return;
      }

      const result = runPayoutDuplicates(parsed.value);
      if (current !== generation.current) return;
      if (!result.ok) {
        const failure = failureFrom(result.code, result.detail);
        if (result.code === "secret_key_rejected") {
          setRedactions((count) => count + 1);
        }
        setState({ status: "error", failure });
        return;
      }
      setState({ status: "success", result: result.value });
    } catch (error) {
      if (current !== generation.current) return;
      setState({ status: "error", failure: toPayoutDuplicatesFailure(error) });
    }
  }, []);

  const reset = useCallback(() => {
    generation.current += 1;
    setState(IDLE);
  }, []);

  return { state, submit, reset, redactions };
}
