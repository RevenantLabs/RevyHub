const SECRET_PREFIX = /^S/;
const SECRET_SEED = /^S[A-Z2-7]{55}$/;

/**
 * Reject secret seeds. Asset codes may start with S, so only seed-shaped
 * values and issuer/account fields are refused on the prefix alone.
 */
export function looksLikeSecretSeed(value: string): boolean {
  const trimmed = value.trim();
  return SECRET_SEED.test(trimmed) || (SECRET_PREFIX.test(trimmed) && trimmed.length >= 56);
}

export function containsSecretMaterial(raw: string): boolean {
  return raw.split(/[^A-Za-z0-9]+/).some((token) => looksLikeSecretSeed(token));
}

export function issuerStartsWithSecret(issuer: string): boolean {
  return SECRET_PREFIX.test(issuer.trim());
}

export function valueStartsWithSecret(value: unknown): boolean {
  return typeof value === "string" && looksLikeSecretSeed(value);
}
