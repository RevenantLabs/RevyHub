import { StrKey } from "@stellar/stellar-sdk";

/**
 * True when a value starts with the secret-seed prefix.
 *
 * Checked on the prefix alone, before any checksum work, so a seed is never
 * decoded, stored or rendered.
 */
export function startsWithSecretPrefix(value: string): boolean {
  return value.trim().startsWith("S");
}

/** Stellar secret seeds are `S` plus 55 base32 characters. */
const SECRET_TOKEN = /(?:^|[^A-Z2-7])S[A-Z2-7]{55}(?:[^A-Z2-7]|$)/;

/** True when pasted text contains a secret seed token anywhere. */
export function containsSecretSeed(raw: string): boolean {
  return SECRET_TOKEN.test(raw);
}

/** True when the value is a checksum-valid ed25519 public account (`G…`). */
export function isPublicAccount(value: string): boolean {
  if (startsWithSecretPrefix(value)) return false;
  return StrKey.isValidEd25519PublicKey(value);
}
