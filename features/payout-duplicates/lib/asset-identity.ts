import { StrKey } from "@stellar/stellar-sdk";
import { fieldStartsWithSecret } from "@/features/payout-duplicates/lib/secret-guard";
import type { PayoutDuplicatesErrorCode } from "@/features/payout-duplicates/types";

const ASSET_CODE = /^[A-Za-z0-9]{1,12}$/;

export interface NormalizedAsset {
  assetCode: string;
  issuer: string | null;
  assetKey: string;
}

export function isNativeCode(code: string): boolean {
  const value = code.trim().toLowerCase();
  return value === "" || value === "native" || value === "xlm";
}

/**
 * Resolve asset identity. Native payouts carry no issuer. Credit payouts keep
 * the issuer so two assets that share a code never collapse into one.
 */
export function normalizeAsset(
  assetCode: string,
  issuer: string | null
): { ok: true; value: NormalizedAsset } | { ok: false; code: PayoutDuplicatesErrorCode; field: string } {
  const code = assetCode.trim();
  const issuerValue = issuer?.trim() ?? "";

  if (issuerValue && fieldStartsWithSecret(issuerValue)) {
    return { ok: false, code: "secret_key_rejected", field: "issuer" };
  }

  if (isNativeCode(code)) {
    if (issuerValue) {
      return { ok: false, code: "unexpected_issuer_for_native", field: "issuer" };
    }
    return { ok: true, value: { assetCode: "XLM", issuer: null, assetKey: "native" } };
  }

  if (!ASSET_CODE.test(code)) {
    return { ok: false, code: "invalid_asset_code", field: "assetCode" };
  }
  if (!issuerValue) {
    return { ok: false, code: "missing_issuer", field: "issuer" };
  }
  if (!StrKey.isValidEd25519PublicKey(issuerValue.toUpperCase())) {
    return { ok: false, code: "invalid_issuer", field: "issuer" };
  }

  const normalizedIssuer = issuerValue.toUpperCase();
  const normalizedCode = code.toUpperCase();
  return {
    ok: true,
    value: {
      assetCode: normalizedCode,
      issuer: normalizedIssuer,
      assetKey: `${normalizedCode}:${normalizedIssuer}`
    }
  };
}
