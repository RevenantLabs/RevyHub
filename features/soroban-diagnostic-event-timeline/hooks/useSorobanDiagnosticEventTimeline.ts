"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { isErr } from "@/core/result/result";
import { analyzeDiagnosticEventTimeline } from "@/features/soroban-diagnostic-event-timeline/lib/sorobanDiagnosticEventTimeline";
import {
  containsSecretSeed,
  parseDiagnosticTimelineInput,
} from "@/features/soroban-diagnostic-event-timeline/schema";
import type {
  DiagnosticTimelineErrorCode,
  DiagnosticTimelineSummary,
  EventOriginFilter,
  RawDiagnosticTimelineInput,
} from "@/features/soroban-diagnostic-event-timeline/types";

export type UseDiagnosticTimelineState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; summary: DiagnosticTimelineSummary }
  | { status: "error"; code: DiagnosticTimelineErrorCode };

export function useSorobanDiagnosticEventTimeline() {
  const [state, setState] = useState<UseDiagnosticTimelineState>({
    status: "idle",
  });
  const [filter, setFilter] = useState<EventOriginFilter>("all");
  const [redactions, setRedactions] = useState(0);
  const runIdRef = useRef(0);

  const submit = useCallback((raw: RawDiagnosticTimelineInput) => {
    const runId = runIdRef.current + 1;
    runIdRef.current = runId;
    setState({ status: "loading" });

    if (
      containsSecretSeed(raw.bundleText) ||
      containsSecretSeed(raw.maxDepth)
    ) {
      setRedactions((c) => c + 1);
      if (runId === runIdRef.current) {
        setState({ status: "error", code: "invalid_input" });
      }
      return;
    }

    const parsed = parseDiagnosticTimelineInput(raw);
    if (isErr(parsed)) {
      if (runId === runIdRef.current) {
        setState({ status: "error", code: parsed.code });
      }
      return;
    }

    const res = analyzeDiagnosticEventTimeline(parsed.value);
    if (runId !== runIdRef.current) return;

    setFilter("all");
    setState(
      res.ok
        ? { status: "success", summary: res.value }
        : { status: "error", code: res.code },
    );
  }, []);

  const visibleEvents = useMemo(() => {
    if (state.status !== "success") return [];
    const events = state.summary.events;
    if (filter === "all") return events;
    if (filter === "committed_contract") {
      return events.filter((e) => e.originLabel === "committed_contract_event");
    }
    if (filter === "diagnostic_only") {
      return events.filter(
        (e) =>
          e.originLabel === "diagnostic_event" ||
          e.originLabel === "simulation_diagnostic" ||
          e.originLabel === "system_event",
      );
    }
    return events.filter(
      (e) => e.status === "malformed" || e.inSuccessfulContractCall === false,
    );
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
    visibleEvents,
    submit,
    reset,
    redactions,
  };
}
