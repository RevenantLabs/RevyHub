/**
 * Stellar secret seeds are 56-character base32 strings that start with `S`.
 *
 * Rejection happens on the prefix alone. A checksum is never computed, because
 * decoding a seed is already one step too far for a support tool that must
 * never hold one.
 */
export function looksLikeSecretKey(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.startsWith("S");
}

/**
 * Scans raw text for a secret-shaped token before JSON parsing.
 *
 * The scan runs on the unparsed paste so a seed that makes the document
 * invalid JSON is still rejected as a secret rather than as a syntax error,
 * and so the token never has to be echoed to explain the failure.
 */
export function rawContainsSecretKey(raw: string): boolean {
  const tokens = raw.split(/[^A-Za-z0-9]+/);
  return tokens.some((token) => token.startsWith("S") && token.length >= 2);
}
