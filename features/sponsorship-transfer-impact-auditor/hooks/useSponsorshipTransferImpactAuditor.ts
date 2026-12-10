"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { isErr } from "@/core/result/result";
import { auditSponsorshipTransferImpact } from "@/features/sponsorship-transfer-impact-auditor/lib/sponsorshipTransferImpactAuditor";
import {
  containsSecretSeed,
  parseSponsorshipAuditInput,
} from "@/features/sponsorship-transfer-impact-auditor/schema";
import type {
  RawSponsorshipAuditInput,
  SponsorshipAuditErrorCode,
  SponsorshipChangeFilter,
  SponsorshipTransferAuditResult,
} from "@/features/sponsorship-transfer-impact-auditor/types";

export type UseSponsorshipTransferImpactAuditorState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; result: SponsorshipTransferAuditResult }
  | { status: "error"; code: SponsorshipAuditErrorCode };

export function useSponsorshipTransferImpactAuditor() {
  const [state, setState] =
    useState<UseSponsorshipTransferImpactAuditorState>({ status: "idle" });
  const [filter, setFilter] = useState<SponsorshipChangeFilter>("changed");
  const [redactions, setRedactions] = useState(0);
  const runIdRef = useRef(0);

  const submit = useCallback((raw: RawSponsorshipAuditInput) => {
    const runId = runIdRef.current + 1;
    runIdRef.current = runId;
    setState({ status: "loading" });

    if (
      containsSecretSeed(raw.beforeSnapshot) ||
      containsSecretSeed(raw.afterSnapshot) ||
      containsSecretSeed(raw.baseReserveXlm)
    ) {
      setRedactions((count) => count + 1);
      if (runId === runIdRef.current) {
        setState({ status: "error", code: "invalid_input" });
      }
      return;
    }

    const parsed = parseSponsorshipAuditInput(raw);
    if (isErr(parsed)) {
      if (runId === runIdRef.current) {
        setState({ status: "error", code: parsed.code });
      }
      return;
    }

    const audited = auditSponsorshipTransferImpact(parsed.value);
    if (runId !== runIdRef.current) return;

    setFilter("changed");
    if (isErr(audited)) {
      setState({ status: "error", code: audited.code });
    } else {
      setState({ status: "success", result: audited.value });
    }
  }, []);

  const visibleChanges = useMemo(() => {
    if (state.status !== "success") return [];
    if (filter === "all") return state.result.changes;
    if (filter === "changed") {
      return state.result.changes.filter((c) => c.changeKind !== "unchanged");
    }
    return state.result.changes.filter((c) => c.changeKind === filter);
  }, [state, filter]);

  const reset = useCallback(() => {
    runIdRef.current += 1;
    setFilter("changed");
    setState({ status: "idle" });
  }, []);

  return {
    state,
    filter,
    setFilter,
    visibleChanges,
    submit,
    reset,
    redactions,
  };
}
