export function formatStroopsToXlmLabel(stroopsRaw: string): string {
  const value = BigInt(stroopsRaw);
  const neg = value < BigInt(0);
  const abs = neg ? -value : value;
  const whole = abs / BigInt(10_000_000);
  const frac = (abs % BigInt(10_000_000))
    .toString()
    .padStart(7, "0")
    .replace(/0+$/, "");
  const decimal = frac ? `${whole.toString()}.${frac}` : whole.toString();
  return `${neg ? "-" : ""}${decimal} XLM`;
}

export function formatMetricValue(value: string | null, unit: string): string {
  if (value === null) return "Unavailable";
  if (unit === "stroops") {
    return `${value} stroops (${formatStroopsToXlmLabel(value)})`;
  }
  return `${value} ${unit}`;
}

export function formatSignedMetricDelta(
  delta: string | null,
  unit: string,
): string {
  if (delta === null) return "Unavailable";
  const big = BigInt(delta);
  const sign = big > BigInt(0) ? "+" : "";
  if (unit === "stroops") {
    return `${sign}${delta} stroops (${sign}${formatStroopsToXlmLabel(delta)})`;
  }
  return `${sign}${delta} ${unit}`;
}
