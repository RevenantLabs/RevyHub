import type { RationalPrice } from "@/features/pool-price-bounds/types";

export const INT32_MAX = 2_147_483_647n;
export const INT64_MAX = 9_223_372_036_854_775_807n;

export function gcd(left: bigint, right: bigint): bigint {
  let a = left < 0n ? -left : left;
  let b = right < 0n ? -right : right;
  while (b !== 0n) {
    const next = a % b;
    a = b;
    b = next;
  }
  return a === 0n ? 1n : a;
}

/** Reduce a signed rational. Denominator is always stored positive. */
export function reduceSigned(numerator: bigint, denominator: bigint): RationalPrice {
  if (denominator === 0n) {
    throw new Error("zero denominator");
  }
  const sign = denominator < 0n ? -1n : 1n;
  const n = numerator * sign;
  const d = denominator * sign;
  const divisor = gcd(n, d);
  return { n: n / divisor, d: d / divisor };
}

export function reducePositive(numerator: bigint, denominator: bigint): RationalPrice | null {
  if (numerator <= 0n || denominator <= 0n) return null;
  return reduceSigned(numerator, denominator);
}

/**
 * Compare a/b with c/d using cross products so no rounding occurs.
 * Returns negative when a/b < c/d, zero when equal, positive when greater.
 */
export function compareRationals(a: RationalPrice, b: RationalPrice): number {
  const left = a.n * b.d;
  const right = b.n * a.d;
  if (left < right) return -1;
  if (left > right) return 1;
  return 0;
}

export function subtractRationals(left: RationalPrice, right: RationalPrice): RationalPrice {
  return reduceSigned(left.n * right.d - right.n * left.d, left.d * right.d);
}

export function absoluteRational(value: RationalPrice): RationalPrice {
  return { n: value.n < 0n ? -value.n : value.n, d: value.d };
}

/** Parse a protocol Price component: a positive int32. */
export function parsePriceComponent(raw: unknown): bigint | null {
  if (typeof raw === "number") {
    if (!Number.isInteger(raw) || raw <= 0 || raw > 2_147_483_647) return null;
    return BigInt(raw);
  }
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!/^[1-9]\d*$/.test(trimmed)) return null;
  try {
    const value = BigInt(trimmed);
    if (value <= 0n || value > INT32_MAX) return null;
    return value;
  } catch {
    return null;
  }
}

export function parseRationalPrice(raw: unknown): RationalPrice | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as { n?: unknown; d?: unknown };
  const n = parsePriceComponent(record.n);
  const d = parsePriceComponent(record.d);
  if (n === null || d === null) return null;
  return { n, d };
}
