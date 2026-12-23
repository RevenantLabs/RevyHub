import { StrKey } from "@stellar/stellar-sdk";

/**
 * True when a value starts with `S`.
 *
 * The check is prefix-only: a pasted seed is refused before any checksum work
 * and is never decoded.
 */
export function startsWithSecretPrefix(value: string): boolean {
  return value.trim().toUpperCase().startsWith("S");
}

export function isPublicAccountId(value: string): boolean {
  const address = value.trim();
  if (!address || startsWithSecretPrefix(address)) return false;
  return StrKey.isValidEd25519PublicKey(address) || StrKey.isValidMed25519PublicKey(address);
}

const HASH = /^[a-fA-F0-9]{64}$/;

export function isTransactionHash(value: string): boolean {
  return HASH.test(value.trim());
}

export function normalizeHash(value: string): string {
  return value.trim().toLowerCase();
}

/** Seed-shaped token anywhere in pasted text. Never returned to the caller. */
const SECRET_SEED = /S[A-Z2-7]{55}/;

export function containsSecretSeed(raw: string): boolean {
  return SECRET_SEED.test(raw);
}
