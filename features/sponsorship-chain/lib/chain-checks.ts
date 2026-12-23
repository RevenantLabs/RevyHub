import { isBegin, isEnd } from "@/features/sponsorship-chain/schema";
import { baseAccount, resolvePairs } from "@/features/sponsorship-chain/lib/sponsor-pairs";
import type { ChainInput, ChainResult, ChainFinding } from "@/features/sponsorship-chain/types";

/** Pair each end with its sponsored operation source, then report open begins. */
export function checkChain(input: ChainInput): ChainResult {
  const { events, remaining } = resolvePairs(input);
  const findings: ChainFinding[] = [];
  const unsupportedIndexes: number[] = [];
  for (const { operation, active, conflict } of events) {
    if (isBegin(operation.type)) {
      if (conflict) findings.push({ code: conflict === "duplicate" ? "duplicate_begin" : "recursive_conflict", beginIndex: operation.index, endIndex: null, sponsor: baseAccount(operation.effectiveSource), sponsored: baseAccount(operation.sponsoredId!) });
    } else if (isEnd(operation.type)) {
      findings.push({ code: active ? "paired" : "unmatched_end", beginIndex: active?.beginIndex ?? null, endIndex: operation.index, sponsor: active?.sponsor ?? null, sponsored: baseAccount(operation.effectiveSource) });
    } else unsupportedIndexes.push(operation.index);
  }
  for (const pair of remaining) findings.push({ code: "missing_end", beginIndex: pair.beginIndex, endIndex: null, sponsor: pair.sponsor, sponsored: pair.sponsored });
  findings.sort((a, b) => (a.beginIndex ?? a.endIndex ?? 0) - (b.beginIndex ?? b.endIndex ?? 0));
  return { input, findings, unsupportedIndexes, status: findings.length === 0 ? "empty" : findings.some((finding) => finding.code !== "paired") ? "incomplete" : "complete" };
}
