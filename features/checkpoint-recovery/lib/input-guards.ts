/** A seed-like value is discarded before parsing or rendering imported text. */
export function containsSensitiveInput(raw: string): boolean {
  const seedLike = /S[A-Z2-7]{55}/i;
  if (seedLike.test(raw)) return true;
  // JSON escapes must not turn a hidden seed into an accepted value.
  try { return seedLike.test(JSON.stringify(JSON.parse(raw))); }
  catch { return false; }
}
