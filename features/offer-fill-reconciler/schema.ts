import { StrKey } from "@stellar/stellar-sdk";
import { err, ok, type Result } from "@/core/result/result";
import type {
  CanonicalAssetKey,
  OfferFillErrorCode,
  RawOfferReconcileInput,
  ValidatedOfferReconcileInput,
} from "@/features/offer-fill-reconciler/types";

export const MAX_EVIDENCE_TEXT_LENGTH = 131_072;
export const MAX_EVIDENCE_RECORDS = 400;

const SECRET_SEED_PATTERN = /\bS[A-Z2-7]{55}\b/;
const INTEGER_ID_PATTERN = /^[1-9]\d{0,19}$/;
const STELLAR_DECIMAL_PATTERN = /^\d+(?:\.\d{1,7})?$/;

export function containsSecretSeed(text: string): boolean {
  return SECRET_SEED_PATTERN.test(text);
}

/** Validates an asset specifier ("native", "XLM", or "CODE:GISSUER"). */
export function canonicalizeAssetIdentifier(raw: string): CanonicalAssetKey | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const upper = trimmed.toUpperCase();
  if (upper === "NATIVE" || upper === "XLM") {
    return "native";
  }

  const colonIdx = trimmed.indexOf(":");
  if (colonIdx <= 0) return null;
  const code = trimmed.slice(0, colonIdx).trim();
  const issuer = trimmed.slice(colonIdx + 1).trim();

  if (!/^[A-Za-z0-9]{1,12}$/.test(code)) return null;
  if (!StrKey.isValidEd25519PublicKey(issuer)) return null;
  return `${code}:${issuer}`;
}

export function decimalToStroops(raw: string): bigint | null {
  const trimmed = raw.trim();
  if (!STELLAR_DECIMAL_PATTERN.test(trimmed)) return null;
  const [whole, frac = ""] = trimmed.split(".");
  return BigInt(whole) * BigInt(10_000_000) + BigInt(frac.padEnd(7, "0"));
}

export function parseOfferReconcileInput(
  raw: RawOfferReconcileInput,
): Result<ValidatedOfferReconcileInput, OfferFillErrorCode> {
  const offerId = raw.offerId.trim();
  const sellingRaw = raw.sellingAsset.trim();
  const buyingRaw = raw.buyingAsset.trim();
  const evidenceJson = raw.evidenceJson.trim();

  if (!offerId || !sellingRaw || !buyingRaw || !evidenceJson) {
    return err("empty_input");
  }

  if (
    containsSecretSeed(offerId) ||
    containsSecretSeed(sellingRaw) ||
    containsSecretSeed(buyingRaw) ||
    containsSecretSeed(evidenceJson)
  ) {
    return err("invalid_input");
  }

  if (evidenceJson.length > MAX_EVIDENCE_TEXT_LENGTH) {
    return err("too_large");
  }

  if (!INTEGER_ID_PATTERN.test(offerId)) {
    return err("invalid_input");
  }

  const sellingAsset = canonicalizeAssetIdentifier(sellingRaw);
  const buyingAsset = canonicalizeAssetIdentifier(buyingRaw);
  if (!sellingAsset || !buyingAsset || sellingAsset === buyingAsset) {
    return err("invalid_input");
  }

  return ok({
    offerId,
    sellingAsset,
    buyingAsset,
    evidenceJson,
  });
}
