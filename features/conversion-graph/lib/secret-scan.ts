const SECRET_SEED = /^[Ss][A-Za-z2-7]{55}$/;
const SECRET_TOKEN = /(^|[^A-Za-z2-7])[Ss][A-Za-z2-7]{55}([^A-Za-z2-7]|$)/;

/**
 * True when a value looks like a Stellar secret seed.
 *
 * Address fields reject the `S` prefix alone, before any checksum work.
 * This helper never returns the inspected value.
 */
export function isSecretSeed(value: string): boolean {
  const trimmed = value.replace(/\s+/g, "");
  return trimmed.startsWith("S") || trimmed.startsWith("s");
}

export function looksLikeSecretSeed(value: string): boolean {
  return SECRET_SEED.test(value.replace(/\s+/g, ""));
}

/** True when pasted or uploaded text contains a secret-seed token. */
export function containsSecretSeed(text: string): boolean {
  const trimmed = text.trim();
  if (looksLikeSecretSeed(trimmed)) return true;
  return SECRET_TOKEN.test(text);
}

/**
 * Walk parsed JSON and reject seed-shaped strings.
 *
 * Snapshot ids such as `sample-conversion-graph` start with `s` and are public
 * labels, so only 56-character seed tokens are treated as secrets here.
 */
export function jsonContainsSecret(value: unknown): boolean {
  if (typeof value === "string") return looksLikeSecretSeed(value) || SECRET_TOKEN.test(value);
  if (Array.isArray(value)) return value.some(jsonContainsSecret);
  if (value && typeof value === "object") {
    return Object.entries(value as Record<string, unknown>).some(([key, nested]) => {
      if (
        (key === "issuer" || key === "asset_issuer") &&
        typeof nested === "string" &&
        isSecretSeed(nested)
      ) {
        return true;
      }
      return jsonContainsSecret(nested);
    });
  }
  return false;
}
