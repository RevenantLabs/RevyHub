/**
 * Detects Stellar secret seeds by prefix and length, before any checksum work.
 *
 * Contract rule: reject anything that looks like a seed on the `S` prefix,
 * and never keep the value in error details or results.
 */
const SECRET_TOKEN = /^[Ss][A-Za-z2-7]{55}$/;

export function looksLikeSecretSeed(value: string): boolean {
  return SECRET_TOKEN.test(value.trim());
}

export function containsSecretSeed(raw: string): boolean {
  if (looksLikeSecretSeed(raw)) return true;

  const tokens = raw.split(/[^A-Za-z2-7]+/).filter(Boolean);
  return tokens.some((token) => looksLikeSecretSeed(token));
}

export function issuerStartsWithSecretPrefix(issuer: string): boolean {
  const compact = issuer.replace(/\s+/g, "");
  return compact.startsWith("S") || compact.startsWith("s");
}
