/**
 * StrKey shape of an ed25519 secret seed. Matched on the `S` prefix and
 * length alone, before any checksum or JSON parse.
 */
const SECRET_SEED = /S[A-Z2-7]{55}/;

/**
 * True when the pasted text contains a secret seed.
 *
 * The trimmed input is also refused when it starts with `S` on the prefix
 * alone, so a seed pasted on its own never reaches later checks.
 */
export function containsSecretKey(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("S")) return true;
  return SECRET_SEED.test(raw);
}
