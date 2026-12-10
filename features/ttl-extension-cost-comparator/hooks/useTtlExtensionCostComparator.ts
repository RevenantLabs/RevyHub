"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { isErr } from "@/core/result/result";
import { compareTtlSimulationCosts } from "@/features/ttl-extension-cost-comparator/lib/ttlExtensionCostComparator";
import {
  containsSecretSeed,
  parseTtlComparatorInput,
} from "@/features/ttl-extension-cost-comparator/schema";
import type {
  FootprintFilter,
  RawTtlComparatorInput,
  TtlComparatorErrorCode,
  TtlCostComparisonResult,
} from "@/features/ttl-extension-cost-comparator/types";

export type UseTtlCostComparatorState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; result: TtlCostComparisonResult }
  | { status: "error"; code: TtlComparatorErrorCode };

export function useTtlExtensionCostComparator() {
  const [state, setState] = useState<UseTtlCostComparatorState>({
    status: "idle",
  });
  const [filter, setFilter] = useState<FootprintFilter>("all");
  const [redactions, setRedactions] = useState(0);
  const runIdRef = useRef(0);

  const submit = useCallback((raw: RawTtlComparatorInput) => {
    const runId = runIdRef.current + 1;
    runIdRef.current = runId;
    setState({ status: "loading" });

    if (
      containsSecretSeed(raw.baselineBundle) ||
      containsSecretSeed(raw.candidateBundle) ||
      containsSecretSeed(raw.networkPassphrase)
    ) {
      setRedactions((c) => c + 1);
      if (runId === runIdRef.current) {
        setState({ status: "error", code: "invalid_input" });
      }
      return;
    }

    const parsed = parseTtlComparatorInput(raw);
    if (isErr(parsed)) {
      if (runId === runIdRef.current) {
        setState({ status: "error", code: parsed.code });
      }
      return;
    }

    const res = compareTtlSimulationCosts(parsed.value);
    if (runId !== runIdRef.current) return;

    setFilter("all");
    setState(
      res.ok
        ? { status: "success", result: res.value }
        : { status: "error", code: res.code },
    );
  }, []);

  const visibleFootprintItems = useMemo(() => {
    if (state.status !== "success") return [];
    const { sharedKeys, addedKeys, missingKeys } = state.result.footprintDiff;
    if (filter === "added") {
      return addedKeys.map((k) => ({ ...k, status: "added" as const }));
    }
    if (filter === "missing") {
      return missingKeys.map((k) => ({ ...k, status: "missing" as const }));
    }
    if (filter === "shared") {
      return sharedKeys.map((k) => ({ ...k, status: "shared" as const }));
    }
    return [
      ...addedKeys.map((k) => ({ ...k, status: "added" as const })),
      ...missingKeys.map((k) => ({ ...k, status: "missing" as const })),
      ...sharedKeys.map((k) => ({ ...k, status: "shared" as const })),
    ];
  }, [state, filter]);

  const reset = useCallback(() => {
    runIdRef.current += 1;
    setFilter("all");
    setState({ status: "idle" });
  }, []);

  return {
    state,
    filter,
    setFilter,
    visibleFootprintItems,
    submit,
    reset,
    redactions,
  };
}
