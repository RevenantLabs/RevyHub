import { errorCopy } from "@/features/sponsorship-chain/copy";
import { formatLocation } from "@/features/sponsorship-chain/lib/format";
import type { ChainErrorCode, InputProblem } from "@/features/sponsorship-chain/types";

/** Map a local validation failure to actionable copy without echoing pasted data. */
export function describeChainError(code: ChainErrorCode, problem: InputProblem) {
  return {
    title: errorCopy[code].title,
    description: `${formatLocation(problem)}: ${errorCopy[code].description}`
  };
}
