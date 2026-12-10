import { err, ok, type Result } from "@/core/result/result";
import type {
  CollisionAuditErrorCode,
  RawCollisionAuditInput,
  ValidatedCollisionAuditInput,
} from "@/features/soroban-storage-key-collision-auditor/types";

export const MAX_BATCH_TEXT_LENGTH = 131_072;
export const MAX_KEY_ENTRIES = 100;

const SECRET_SEED_PATTERN = /\bS[A-Z2-7]{55}\b/;

export function containsSecretSeed(text: string): boolean {
  return SECRET_SEED_PATTERN.test(text);
}

export function parseCollisionAuditInput(
  raw: RawCollisionAuditInput,
): Result<ValidatedCollisionAuditInput, CollisionAuditErrorCode> {
  const batchText = raw.batchText.trim();
  if (!batchText) return err("empty_input");

  if (containsSecretSeed(batchText)) {
    return err("invalid_input");
  }

  if (batchText.length > MAX_BATCH_TEXT_LENGTH) {
    return err("too_large");
  }

  return ok({ batchText });
}
