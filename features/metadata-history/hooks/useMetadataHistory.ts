"use client";

import { useCallback, useState } from "react";
import { isErr } from "@/core/result/result";
import { parseMetadataHistoryInput } from "@/features/metadata-history/schema";
import { runMetadataHistory } from "@/features/metadata-history/lib/metadataHistory";
import { toMetadataHistoryErrorCode } from "@/features/metadata-history/lib/metadataHistory.errors";
import type {
  MetadataHistoryErrorCode,
  MetadataHistoryErrorDetail,
  MetadataHistoryResult
} from "@/features/metadata-history/types";

export type MetadataHistoryState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; result: MetadataHistoryResult }
  | { status: "error"; code: MetadataHistoryErrorCode; detail?: MetadataHistoryErrorDetail };

export function useMetadataHistory() {
  const [state, setState] = useState<MetadataHistoryState>({ status: "idle" });

  const submit = useCallback((raw: string) => {
    setState({ status: "loading" });

    try {
      const parsed = parseMetadataHistoryInput(raw);
      if (isErr(parsed)) {
        setState({ status: "error", code: parsed.code, detail: parsed.detail });
        return;
      }

      const result = runMetadataHistory(parsed.value);
      setState(
        result.ok
          ? { status: "success", result: result.value }
          : { status: "error", code: result.code, detail: result.detail }
      );
    } catch (error) {
      setState({ status: "error", code: toMetadataHistoryErrorCode(error) });
    }
  }, []);

  const reset = useCallback(() => {
    setState({ status: "idle" });
  }, []);

  return { state, submit, reset };
}
