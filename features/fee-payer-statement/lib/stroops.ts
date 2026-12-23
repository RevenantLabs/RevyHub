/**
 * Parses an integer stroop amount.
 *
 * Horizon sometimes returns `fee_charged` as a JSON number. Only safe integers
 * are accepted as numbers; larger values must arrive as decimal strings so
 * they never pass through IEEE-754.
 */
const STROOPS = /^(0|[1-9][0-9]*)$/;

export function parseStroops(value: unknown): string | null {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return STROOPS.test(trimmed) ? trimmed : null;
  }

  if (typeof value === "number") {
    if (!Number.isInteger(value) || !Number.isSafeInteger(value) || value < 0) return null;
    return String(value);
  }

  if (typeof value === "bigint") {
    if (value < 0n) return null;
    return value.toString();
  }

  return null;
}

export function addStroops(left: string, right: string): string {
  return (BigInt(left) + BigInt(right)).toString();
}

/** True when a value is present but not a valid integer stroop amount. */
export function isMalformedStroops(value: unknown): boolean {
  if (value === undefined || value === null || value === "") return false;
  return parseStroops(value) === null;
}
