"use client";

import { useCallback, useRef, useState } from "react";
import { isErr } from "@/core/result/result";
import { toPoolPriceBoundsFailure } from "@/features/pool-price-bounds/lib/poolPriceBounds.errors";
import { runPoolPriceBounds } from "@/features/pool-price-bounds/lib/poolPriceBounds";
import { parsePoolPriceBoundsInput } from "@/features/pool-price-bounds/schema";
import type { ReviewFailure, ReviewResult } from "@/features/pool-price-bounds/types";

export type PoolPriceBoundsState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; result: ReviewResult }
  | { status: "incomplete"; result: ReviewResult }
  | { status: "empty"; failure: ReviewFailure }
  | { status: "error"; failure: ReviewFailure };

const IDLE: PoolPriceBoundsState = { status: "idle" };

function failureFrom(
  code: ReviewFailure["code"],
  detail: ReviewFailure | undefined
): ReviewFailure {
  return detail ?? { code, issues: [{ path: "document", code }] };
}

export function usePoolPriceBounds() {
  const [state, setState] = useState<PoolPriceBoundsState>(IDLE);
  const [redactions, setRedactions] = useState(0);
  const generation = useRef(0);

  const submit = useCallback(async (raw: string) => {
    const current = ++generation.current;
    setState({ status: "loading" });
    await Promise.resolve();
    if (current !== generation.current) return;

    try {
      const parsed = parsePoolPriceBoundsInput(raw);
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
        setState({ status: "error", failure });
        return;
      }

      const result = runPoolPriceBounds(parsed.value);
      if (current !== generation.current) return;
      if (!result.ok) {
        setState({ status: "error", failure: failureFrom(result.code, result.detail) });
        return;
      }
      setState(
        result.value.outcome === "incomplete"
          ? { status: "incomplete", result: result.value }
          : { status: "success", result: result.value }
      );
    } catch (error) {
      if (current !== generation.current) return;
      setState({ status: "error", failure: toPoolPriceBoundsFailure(error) });
    }
  }, []);

  const reset = useCallback(() => {
    generation.current += 1;
    setState(IDLE);
  }, []);

  return { state, submit, reset, redactions };
}
