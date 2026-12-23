import { ok, type Result } from "@/core/result/result";
import { checkChain } from "@/features/sponsorship-chain/lib/chain-checks";
import type { ChainInput, ChainResult, ChainErrorCode } from "@/features/sponsorship-chain/types";
export function runSponsorshipChain(input: ChainInput): Result<ChainResult, ChainErrorCode> {
  return ok(checkChain(input));
}
