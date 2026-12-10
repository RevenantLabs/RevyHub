import { err, ok, type Result } from "@/core/result/result";
import type {
  RawTtlComparatorInput,
  TtlComparatorErrorCode,
  ValidatedTtlComparatorInput,
} from "@/features/ttl-extension-cost-comparator/types";

export const MAX_SIMULATION_TEXT_LENGTH = 131_072;
export const MAX_PASSPHRASE_LENGTH = 256;

const SECRET_SEED_PATTERN = /\bS[A-Z2-7]{55}\b/;

export function containsSecretSeed(text: string): boolean {
  return SECRET_SEED_PATTERN.test(text);
}

export function parseTtlComparatorInput(
  raw: RawTtlComparatorInput,
): Result<ValidatedTtlComparatorInput, TtlComparatorErrorCode> {
  const baselineBundle = raw.baselineBundle.trim();
  const candidateBundle = raw.candidateBundle.trim();
  const networkPassphrase = raw.networkPassphrase.trim();

  if (!baselineBundle || !candidateBundle || !networkPassphrase) {
    return err("empty_input");
  }

  if (
    containsSecretSeed(baselineBundle) ||
    containsSecretSeed(candidateBundle) ||
    containsSecretSeed(networkPassphrase)
  ) {
    return err("invalid_input");
  }

  if (
    baselineBundle.length > MAX_SIMULATION_TEXT_LENGTH ||
    candidateBundle.length > MAX_SIMULATION_TEXT_LENGTH ||
    networkPassphrase.length > MAX_PASSPHRASE_LENGTH
  ) {
    return err("too_large");
  }

  return ok({
    baselineBundle,
    candidateBundle,
    networkPassphrase,
  });
}
