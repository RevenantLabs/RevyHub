import { extractBaseAddress } from "@stellar/stellar-sdk";
import { isBegin, isEnd } from "@/features/sponsorship-chain/schema";
import type { ChainInput, ChainOperation } from "@/features/sponsorship-chain/types";

export interface ActivePair { sponsor: string; sponsored: string; beginIndex: number }
export interface PairEvent { operation: ChainOperation; active: ActivePair | null; conflict: "duplicate" | "recursive" | null }

/** Muxed IDs share the same underlying account for sponsorship rules. */
export function baseAccount(address: string): string {
  return address.startsWith("M") ? extractBaseAddress(address) : address;
}

export function resolvePairs(input: ChainInput): { events: PairEvent[]; remaining: ActivePair[] } {
  const active = new Map<string, ActivePair>();
  const events: PairEvent[] = [];
  for (const operation of input.operations) {
    const sponsor = baseAccount(operation.effectiveSource);
    if (isBegin(operation.type)) {
      const target = baseAccount(operation.sponsoredId!);
      const duplicate = active.has(target);
      const recursive = sponsor === target || active.has(sponsor) || [...active.values()].some((pair) => pair.sponsor === target);
      const pair = { sponsor, sponsored: target, beginIndex: operation.index };
      events.push({ operation, active: pair, conflict: duplicate ? "duplicate" : recursive ? "recursive" : null });
      if (!duplicate && !recursive) active.set(target, pair);
    } else if (isEnd(operation.type)) {
      const pair = active.get(sponsor) ?? null;
      events.push({ operation, active: pair, conflict: null });
      if (pair) active.delete(sponsor);
    } else events.push({ operation, active: null, conflict: null });
  }
  return { events, remaining: [...active.values()] };
}
