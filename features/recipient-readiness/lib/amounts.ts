/** Stellar amounts use exactly 7 decimal places, stored as integer stroops. */
export const STROOPS_PER_UNIT = 10_000_000n;

/** Protocol maximum for a 64-bit signed amount, in stroops. */
export const MAX_STROOPS = 9_223_372_036_854_775_807n;

const AMOUNT_SHAPE = /^(0|[1-9]\d*)(\.\d{1,7})?$/;

export type AmountIssue = "missing_amount" | "invalid_amount" | "non_positive_amount" | "amount_too_large";

/** Converts a decimal amount string to stroops without using floating point. */
export function toStroops(amount: string): bigint {
  const [whole, fraction = ""] = amount.split(".");
  return BigInt(whole || "0") * STROOPS_PER_UNIT + BigInt(fraction.padEnd(7, "0").slice(0, 7));
}

/** Renders stroops as a 7-decimal string. */
export function fromStroops(stroops: bigint): string {
  const sign = stroops < 0n ? "-" : "";
  const absolute = stroops < 0n ? -stroops : stroops;
  const whole = absolute / STROOPS_PER_UNIT;
  const fraction = (absolute % STROOPS_PER_UNIT).toString().padStart(7, "0");
  return `${sign}${whole}.${fraction}`;
}

/**
 * Validates a payment or trustline amount string.
 *
 * JSON numbers are rejected: they cannot represent every 7-decimal Stellar
 * amount, and `Number` silently rounds past the safe integer range.
 */
export function validateAmountString(raw: unknown, { allowZero }: { allowZero: boolean }): AmountIssue | null {
  if (raw === undefined || raw === null || raw === "") return "missing_amount";
  if (typeof raw !== "string") return "invalid_amount";
  if (!AMOUNT_SHAPE.test(raw)) return "invalid_amount";

  const stroops = toStroops(raw);
  if (!allowZero && stroops <= 0n) return "non_positive_amount";
  if (allowZero && stroops < 0n) return "invalid_amount";
  if (stroops > MAX_STROOPS) return "amount_too_large";
  return null;
}

/** Remaining receive capacity: limit − balance − buying liabilities, floored at zero. */
export function remainingCapacity(
  limit: bigint,
  balance: bigint,
  buyingLiabilities: bigint
): bigint {
  const remaining = limit - balance - buyingLiabilities;
  return remaining > 0n ? remaining : 0n;
}
