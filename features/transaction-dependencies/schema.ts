import { err, ok, type Result } from "@/core/result/result";
import { MAX_INPUT_LENGTH } from "@/features/transaction-dependencies/lib/limits";
import {
  containsSecretSeed,
  containsSignedOrSecretMaterial,
  startsWithSecretPrefix
} from "@/features/transaction-dependencies/lib/secrets";
import type { TransactionDependenciesErrorCode } from "@/features/transaction-dependencies/types";

const NUL = String.fromCharCode(0);

/**
 * Bounds and screens pasted text before JSON.parse.
 *
 * Size is checked first. Secret seeds and a leading `S` are rejected next so a
 * later parser never decodes them.
 */
export function parseDraftInput(raw: string): Result<string, TransactionDependenciesErrorCode> {
  if (raw.length > MAX_INPUT_LENGTH) return err("input_too_large");

  const text = raw.trim();
  if (!text) return err("empty_input");
  if (text.includes(NUL)) return err("invalid_input");
  if (startsWithSecretPrefix(text) || containsSecretSeed(text)) return err("secret_key");

  return ok(text);
}

/** Parses bounded text as JSON and rejects signed or secret material in the tree. */
export function parseDraftJson(text: string): Result<unknown, TransactionDependenciesErrorCode> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return err("invalid_json");
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return err("invalid_input");
  }

  if (containsSignedOrSecretMaterial(parsed)) {
    const encoded = JSON.stringify(parsed);
    if (containsSecretSeed(encoded) || /"S/.test(encoded)) return err("secret_key");
    return err("signed_material");
  }

  return ok(parsed);
}
