"use client";
import { useCallback, useState } from "react";
import { parseChainInput } from "@/features/sponsorship-chain/schema";
import { runSponsorshipChain } from "@/features/sponsorship-chain/lib/sponsorshipChain";
import type { ChainErrorCode, ChainResult, InputProblem } from "@/features/sponsorship-chain/types";
export type ChainState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; result: ChainResult }
  | { status: "error"; code: ChainErrorCode; problem: InputProblem };
export function useSponsorshipChain() {
  const [state, setState] = useState<ChainState>({ status: "idle" });
  const [redactions, setRedactions] = useState(0);
  const reset = useCallback(() => setState({ status: "idle" }), []);
  const submit = useCallback((raw: string) => {
    setState({ status: "loading" });
    const parsed = parseChainInput(raw);
    if (!parsed.ok) {
      if (parsed.code === "secret_key") setRedactions((count) => count + 1);
      setState({ status: "error", code: parsed.code, problem: parsed.detail! });
      return;
    }
    const checked = runSponsorshipChain(parsed.value);
    if (checked.ok) setState({ status: "success", result: checked.value });
    else setState({ status: "error", code: checked.code, problem: { code: checked.code, field: "input" } });
  }, []);
  return { state, submit, reset, redactions };
}
