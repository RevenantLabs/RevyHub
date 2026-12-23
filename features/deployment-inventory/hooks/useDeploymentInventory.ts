"use client";

import { useCallback, useRef, useState } from "react";
import { isErr } from "@/core/result/result";
import { buildInventory } from "@/features/deployment-inventory/lib/deploymentInventory";
import { readInventoryFile } from "@/features/deployment-inventory/lib/deploymentInventory.errors";
import { displayFileName } from "@/features/deployment-inventory/schema";
import type {
  InventoryErrorCode,
  InventoryErrorDetail,
  InventoryReport,
  InventorySource
} from "@/features/deployment-inventory/types";

export type DeploymentInventoryState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; report: InventoryReport; source: InventorySource }
  | { status: "error"; code: InventoryErrorCode; detail?: InventoryErrorDetail };

/**
 * Indexes pasted or loaded records entirely in this browser.
 *
 * A second submission can start while a file is still reading, so every write
 * checks the submission id it started with. Reset invalidates in-flight work
 * and drops the previous report.
 */
export function useDeploymentInventory() {
  const [state, setState] = useState<DeploymentInventoryState>({ status: "idle" });
  const submissionId = useRef(0);

  const evaluate = useCallback((id: number, text: string, source: InventorySource) => {
    const report = buildInventory(text);
    if (id !== submissionId.current) return;
    if (isErr(report)) {
      setState({ status: "error", code: report.code, detail: report.detail });
      return;
    }
    setState({ status: "success", report: report.value, source });
  }, []);

  const submitText = useCallback(
    (raw: string, source: InventorySource = { kind: "text" }) => {
      submissionId.current += 1;
      const id = submissionId.current;
      setState({ status: "loading" });
      queueMicrotask(() => evaluate(id, raw, source));
    },
    [evaluate]
  );

  const submitFile = useCallback(
    async (file: File) => {
      submissionId.current += 1;
      const id = submissionId.current;
      setState({ status: "loading" });
      const read = await readInventoryFile(file);
      if (id !== submissionId.current) return;
      if (isErr(read)) {
        setState({ status: "error", code: read.code, detail: read.detail });
        return;
      }
      evaluate(id, read.value, { kind: "file", name: displayFileName(file.name) });
    },
    [evaluate]
  );

  const reset = useCallback(() => {
    submissionId.current += 1;
    setState({ status: "idle" });
  }, []);

  return { state, submitText, submitFile, reset };
}
