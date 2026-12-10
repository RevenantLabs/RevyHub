"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { isErr } from "@/core/result/result";
import { auditStorageKeyCollisions } from "@/features/soroban-storage-key-collision-auditor/lib/sorobanStorageKeyCollisionAuditor";
import {
  containsSecretSeed,
  parseCollisionAuditInput,
} from "@/features/soroban-storage-key-collision-auditor/schema";
import type {
  CollisionAuditErrorCode,
  CollisionFilter,
  RawCollisionAuditInput,
  StorageKeyCollisionResult,
} from "@/features/soroban-storage-key-collision-auditor/types";

export type UseKeyCollisionAuditorState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; result: StorageKeyCollisionResult }
  | { status: "error"; code: CollisionAuditErrorCode };

export function useSorobanStorageKeyCollisionAuditor() {
  const [state, setState] = useState<UseKeyCollisionAuditorState>({
    status: "idle",
  });
  const [filter, setFilter] = useState<CollisionFilter>("all");
  const [redactions, setRedactions] = useState(0);
  const runIdRef = useRef(0);

  const submit = useCallback((raw: RawCollisionAuditInput) => {
    const runId = runIdRef.current + 1;
    runIdRef.current = runId;
    setState({ status: "loading" });

    if (containsSecretSeed(raw.batchText)) {
      setRedactions((c) => c + 1);
      if (runId === runIdRef.current) {
        setState({ status: "error", code: "invalid_input" });
      }
      return;
    }

    const parsed = parseCollisionAuditInput(raw);
    if (isErr(parsed)) {
      if (runId === runIdRef.current) {
        setState({ status: "error", code: parsed.code });
      }
      return;
    }

    const res = auditStorageKeyCollisions(parsed.value);
    if (runId !== runIdRef.current) return;

    setFilter("all");
    setState(
      res.ok
        ? { status: "success", result: res.value }
        : { status: "error", code: res.code },
    );
  }, []);

  const visibleGroups = useMemo(() => {
    if (state.status !== "success") return [];
    const groups = state.result.groups;
    if (filter === "collisions") return groups.filter((g) => g.isCollision);
    if (filter === "unique") return groups.filter((g) => !g.isCollision);
    return groups;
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
    visibleGroups,
    submit,
    reset,
    redactions,
  };
}
