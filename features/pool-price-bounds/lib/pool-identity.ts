import { getLiquidityPoolId } from "@stellar/stellar-sdk";
import { toSdkAsset } from "@/features/pool-price-bounds/lib/asset-order";
import type { ParsedAsset } from "@/features/pool-price-bounds/types";

export const POOL_ID_PATTERN = /^[0-9a-fA-F]{64}$/;
export const CONSTANT_PRODUCT_FEE_BP = 30;

export function normalizePoolId(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const value = raw.trim();
  if (!POOL_ID_PATTERN.test(value)) return null;
  return value.toLowerCase();
}

export function parseFeeBp(raw: unknown): number | null {
  if (raw === undefined || raw === null || raw === "") return null;
  if (typeof raw === "number") {
    if (!Number.isInteger(raw) || raw < 0 || raw > 10_000) return null;
    return raw;
  }
  if (typeof raw !== "string" || !/^\d+$/.test(raw.trim())) return null;
  const value = Number(raw.trim());
  if (!Number.isInteger(value) || value < 0 || value > 10_000) return null;
  return value;
}

/** Recompute the constant-product pool ID from ordered assets and fee. */
export function computePoolId(assetA: ParsedAsset, assetB: ParsedAsset, feeBp: number): string {
  return getLiquidityPoolId("constant_product", {
    assetA: toSdkAsset(assetA),
    assetB: toSdkAsset(assetB),
    fee: feeBp
  }).toString("hex");
}
