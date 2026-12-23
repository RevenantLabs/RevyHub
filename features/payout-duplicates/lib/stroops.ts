export const INT64_MAX = 9_223_372_036_854_775_807n;
export const STROOPS_PER_UNIT = 10_000_000n;
export const AMOUNT_PATTERN = /^\d+(?:\.\d{1,7})?$/;

/** Convert a 7-decimal Stellar amount string into stroops. Never uses floats. */
export function parseStroops(raw: unknown): bigint | null {
  if (typeof raw !== "string") return null;
  const value = raw.trim();
  if (!AMOUNT_PATTERN.test(value)) return null;
  const [whole, fraction = ""] = value.split(".");
  try {
    const stroops = BigInt(whole) * STROOPS_PER_UNIT + BigInt(fraction.padEnd(7, "0"));
    if (stroops <= 0n || stroops > INT64_MAX) return null;
    return stroops;
  } catch {
    return null;
  }
}

export function formatStroops(stroops: bigint): string {
  const whole = stroops / STROOPS_PER_UNIT;
  const fraction = (stroops % STROOPS_PER_UNIT).toString().padStart(7, "0");
  return `${whole}.${fraction}`;
}

export function displayAmount(stroops: bigint): string {
  const canonical = formatStroops(stroops);
  const [whole, fraction = ""] = canonical.split(".");
  const trimmed = fraction.replace(/0+$/, "");
  return trimmed ? `${whole}.${trimmed}` : whole;
}
