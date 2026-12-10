"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { isErr } from "@/core/result/result";
import { reconcileOfferFillEvidence } from "@/features/offer-fill-reconciler/lib/offerFillReconciler";
import {
  containsSecretSeed,
  parseOfferReconcileInput,
} from "@/features/offer-fill-reconciler/schema";
import type {
  OfferEvidenceFilter,
  OfferFillErrorCode,
  OfferReconciliationResult,
  RawOfferReconcileInput,
} from "@/features/offer-fill-reconciler/types";

export type UseOfferFillReconcilerState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; result: OfferReconciliationResult }
  | { status: "error"; code: OfferFillErrorCode };

export function useOfferFillReconciler() {
  const [state, setState] = useState<UseOfferFillReconcilerState>({
    status: "idle",
  });
  const [filter, setFilter] = useState<OfferEvidenceFilter>("all");
  const [redactions, setRedactions] = useState(0);
  const runIdRef = useRef(0);

  const submit = useCallback((raw: RawOfferReconcileInput) => {
    const runId = runIdRef.current + 1;
    runIdRef.current = runId;
    setState({ status: "loading" });

    if (
      containsSecretSeed(raw.offerId) ||
      containsSecretSeed(raw.sellingAsset) ||
      containsSecretSeed(raw.buyingAsset) ||
      containsSecretSeed(raw.evidenceJson)
    ) {
      setRedactions((c) => c + 1);
      if (runId === runIdRef.current) {
        setState({ status: "error", code: "invalid_input" });
      }
      return;
    }

    const parsed = parseOfferReconcileInput(raw);
    if (isErr(parsed)) {
      if (runId === runIdRef.current) {
        setState({ status: "error", code: parsed.code });
      }
      return;
    }

    const res = reconcileOfferFillEvidence(parsed.value);
    if (runId !== runIdRef.current) return;

    setFilter("all");
    setState(
      res.ok
        ? { status: "success", result: res.value }
        : { status: "error", code: res.code },
    );
  }, []);

  const visibleTimeline = useMemo(() => {
    if (state.status !== "success") return [];
    if (filter === "all") return state.result.timeline;
    if (filter === "fills") {
      return state.result.timeline.filter((row) => row.kind === "trade_fill");
    }
    return state.result.timeline.filter((row) => row.kind !== "trade_fill");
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
    visibleTimeline,
    submit,
    reset,
    redactions,
  };
}
