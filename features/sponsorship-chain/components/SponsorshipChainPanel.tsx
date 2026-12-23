"use client";
import { Card } from "@/core/ui/Card";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { copy } from "@/features/sponsorship-chain/copy";
import { describeChainError } from "@/features/sponsorship-chain/lib/sponsorshipChain.errors";
import { useSponsorshipChain } from "@/features/sponsorship-chain/hooks/useSponsorshipChain";
import { SponsorshipChainForm } from "@/features/sponsorship-chain/components/SponsorshipChainForm";
import { SponsorshipChainResult } from "@/features/sponsorship-chain/components/SponsorshipChainResult";
import { SponsorshipChainEmptyState } from "@/features/sponsorship-chain/components/SponsorshipChainEmptyState";
export function SponsorshipChainPanel() {
  const { state, submit, reset, redactions } = useSponsorshipChain();
  return <div className="space-y-5">
    <Card><SponsorshipChainForm key={redactions} onSubmit={submit} onReset={reset} pending={state.status === "loading"} /></Card>
    {state.status === "loading" ? <Card role="status">{copy.pending}</Card> : null}
    {state.status === "error" ? <StatusMessage type="error" {...describeChainError(state.code, state.problem)} /> : null}
    {state.status === "success" ? <SponsorshipChainResult result={state.result} /> : null}
    {state.status === "idle" ? <SponsorshipChainEmptyState /> : null}
  </div>;
}
