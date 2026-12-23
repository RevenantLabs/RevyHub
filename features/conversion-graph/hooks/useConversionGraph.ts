"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { isErr } from "@/core/result/result";
import { parseConversionGraphInput, assertFileBound } from "@/features/conversion-graph/schema";
import { runConversionGraph } from "@/features/conversion-graph/lib/conversionGraph";
import { unexpectedFailure } from "@/features/conversion-graph/lib/conversionGraph.errors";
import type {
  ConversionGraphErrorCode,
  ConversionGraphForm,
  ConversionGraphResult,
  ValidationDetail
} from "@/features/conversion-graph/types";

export type ConversionGraphState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; result: ConversionGraphResult }
  | { status: "error"; code: ConversionGraphErrorCode; detail?: ValidationDetail };

export function useConversionGraph() {
  const [state, setState] = useState<ConversionGraphState>({ status: "idle" });
  const generation = useRef(0);

  useEffect(
    () => () => {
      generation.current += 1;
    },
    []
  );

  const reset = useCallback(() => {
    generation.current += 1;
    setState({ status: "idle" });
  }, []);

  const submit = useCallback(async (raw: ConversionGraphForm) => {
    const id = ++generation.current;
    const parsed = parseConversionGraphInput(raw);
    if (isErr(parsed)) {
      setState({ status: "error", code: parsed.code, detail: parsed.detail });
      return;
    }

    setState({ status: "loading" });
    try {
      const result = runConversionGraph(parsed.value);
      if (id !== generation.current) return;
      setState(
        result.ok
          ? { status: "success", result: result.value }
          : { status: "error", code: result.code, detail: result.detail }
      );
    } catch {
      if (id === generation.current) {
        setState({ status: "error", code: unexpectedFailure() });
      }
    }
  }, []);

  const submitFile = useCallback(
    async (file: File, rest: Omit<ConversionGraphForm, "snapshot">) => {
      const bound = assertFileBound(file);
      if (!bound.ok) {
        setState({ status: "error", code: bound.code, detail: bound.detail });
        return;
      }
      const text = await file.text();
      await submit({ ...rest, snapshot: text });
    },
    [submit]
  );

  return { state, submit, submitFile, reset };
}
