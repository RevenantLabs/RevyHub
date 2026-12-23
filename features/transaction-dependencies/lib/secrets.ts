/**
 * Secret-key and signed-envelope detection.
 *
 * A value that starts with `S` is treated as a secret on the prefix alone.
 * The matching text is never returned to callers that render UI.
 */

const SECRET_SEED = /S[A-Z2-7]{55}/;
const SIGNED_KEYS = new Set([
  "signatures",
  "signed",
  "signedEnvelope",
  "envelopeXdr",
  "txXdr",
  "secret",
  "secretKey",
  "seed",
  "privateKey"
]);

export function startsWithSecretPrefix(value: string): boolean {
  return value.trim().startsWith("S");
}

/** True when pasted text contains a checksum-shaped secret seed. */
export function containsSecretSeed(raw: string): boolean {
  return SECRET_SEED.test(raw);
}

export function isSignedMaterialKey(key: string): boolean {
  return SIGNED_KEYS.has(key);
}

/**
 * Walks a parsed JSON value looking for signed-envelope or secret fields.
 *
 * Returns true as soon as one is found so the walker never has to keep the
 * offending value around for a later render.
 */
export function containsSignedOrSecretMaterial(value: unknown): boolean {
  if (typeof value === "string") {
    return startsWithSecretPrefix(value) || SECRET_SEED.test(value);
  }

  if (Array.isArray(value)) {
    return value.some((entry) => containsSignedOrSecretMaterial(entry));
  }

  if (value && typeof value === "object") {
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      if (isSignedMaterialKey(key)) {
        if (key === "signatures" && Array.isArray(nested) && nested.length === 0) {
          continue;
        }
        if (key === "signed" && nested === false) continue;
        return true;
      }
      if (containsSignedOrSecretMaterial(nested)) return true;
    }
  }

  return false;
}
