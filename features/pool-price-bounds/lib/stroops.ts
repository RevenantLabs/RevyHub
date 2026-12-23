import { INT64_MAX } from "@/features/pool-price-bounds/lib/rational";

export const AMOUNT_PATTERN = /^\d+(?:\.\d{1,7})?$/;

/** Convert a 7-decimal Stellar amount string into stroops. Never uses floats. */
export function parseStroops(raw: unknown): bigint | null {
  if (typeof raw !== "string") return null;
  const value = raw.trim();
  if (!AMOUNT_PATTERN.test(value)) return null;
  const [whole, fraction = ""] = value.split(".");
  try {
    const stroops = BigInt(whole) * 10_000_000n + BigInt(fraction.padEnd(7, "0"));
    if (stroops < 0n || stroops > INT64_MAX) return null;
    return stroops;
  } catch {
    return null;
  }
}

export function formatStroops(stroops: bigint): string {
  const whole = stroops / 10_000_000n;
  const fraction = (stroops % 10_000_000n).toString().padStart(7, "0").replace(/0+$/, "");
  return fraction ? `${whole}.${fraction}` : whole.toString();
}

export function isPositiveAmount(raw: unknown): boolean {
  const stroops = parseStroops(raw);
  return stroops !== null && stroops > 0n;
}
