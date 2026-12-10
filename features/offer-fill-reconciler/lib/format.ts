import { decimalToStroops } from "@/features/offer-fill-reconciler/schema";

export function stroopsToDecimalString(stroops: bigint): string {
  const negative = stroops < BigInt(0);
  const abs = negative ? -stroops : stroops;
  const whole = abs / BigInt(10_000_000);
  const frac = (abs % BigInt(10_000_000))
    .toString()
    .padStart(7, "0")
    .replace(/0+$/, "");
  const out = frac.length > 0 ? `${whole.toString()}.${frac}` : whole.toString();
  return negative ? `-${out}` : out;
}

export function formatAmountWithAsset(
  stroopsRaw: string,
  assetKey: string,
): string {
  const val = BigInt(stroopsRaw);
  const label = assetKey === "native" ? "XLM" : assetKey.split(":")[0] ?? assetKey;
  return `${stroopsToDecimalString(val)} ${label}`;
}

export function safeDecimalToStroops(raw: string | undefined): bigint | null {
  if (!raw) return null;
  return decimalToStroops(raw);
}
