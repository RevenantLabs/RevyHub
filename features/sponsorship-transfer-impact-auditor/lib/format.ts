/** Shortens a canonical G.../C... Stellar address for compact UI tables without losing full string on copy/title. */
export function formatAccountShort(accountId: string): string {
  if (accountId.length <= 16) return accountId;
  return `${accountId.slice(0, 6)}...${accountId.slice(-6)}`;
}

/**
 * Formats an exact integer stroops value (as string or BigInt) into XLM with
 * up to 7 fractional digits, never passing through IEEE floats.
 */
export function formatStroopsToXlm(stroopsRaw: string | bigint): string {
  const value = typeof stroopsRaw === "bigint" ? stroopsRaw : BigInt(stroopsRaw);
  const negative = value < BigInt(0);
  const abs = negative ? -value : value;
  const whole = abs / BigInt(10_000_000);
  const frac = (abs % BigInt(10_000_000)).toString().padStart(7, "0").replace(/0+$/, "");
  const body = frac.length > 0 ? `${whole.toString()}.${frac}` : whole.toString();
  return negative ? `-${body}` : body;
}

export function formatSignedStroopsToXlm(stroopsRaw: string | bigint): string {
  const value = typeof stroopsRaw === "bigint" ? stroopsRaw : BigInt(stroopsRaw);
  if (value > BigInt(0)) {
    return `+${formatStroopsToXlm(value)} XLM`;
  }
  return `${formatStroopsToXlm(value)} XLM`;
}

export function formatSignedReserveUnits(units: number): string {
  if (units > 0) return `+${units}`;
  return String(units);
}
