import { StrKey } from "@stellar/stellar-sdk";
import { err, ok, type Result } from "@/core/result/result";
import { isSecretSeed } from "@/features/conversion-graph/lib/secret-scan";
import { MAX_ASSET_LABEL_CHARS } from "@/features/conversion-graph/lib/limits";
import type { AssetIdentity, ConversionGraphErrorCode } from "@/features/conversion-graph/types";

const ASSET_CODE = /^[A-Za-z0-9]{1,12}$/;
const NATIVE_CODES = new Set(["", "xlm", "native", "XLM"]);

export function nativeAsset(): AssetIdentity {
  return { kind: "native", code: "XLM", issuer: null, key: "native" };
}

export function creditAsset(code: string, issuer: string): AssetIdentity {
  return { kind: "credit", code, issuer, key: `${code}:${issuer}` };
}

function readString(value: unknown): string | null {
  return typeof value === "string" ? value.trim() : null;
}

/**
 * Parse a native or credit asset from a string, Horizon object or compact
 * `{ code, issuer }` record. Issuers stay part of identity; the same code on
 * two issuers produces two distinct keys.
 */
export function parseAssetIdentity(
  raw: unknown
): Result<AssetIdentity, ConversionGraphErrorCode> {
  if (raw === null || raw === undefined) return err("invalid_venue");
  if (typeof raw === "string") {
    if (raw.length > MAX_ASSET_LABEL_CHARS) return err("input_too_large");
    return parseAssetLabel(raw);
  }
  if (typeof raw !== "object") return err("invalid_venue");

  const record = raw as Record<string, unknown>;
  const type = readString(record.type) ?? readString(record.asset_type);
  const code = readString(record.code) ?? readString(record.asset_code) ?? "";
  const issuer = readString(record.issuer) ?? readString(record.asset_issuer) ?? "";

  if (type === "native" || (NATIVE_CODES.has(code) && !issuer && type !== "credit_alphanum4" && type !== "credit_alphanum12")) {
    if (issuer) return err("invalid_venue");
    return ok(nativeAsset());
  }

  return parseCredit(code, issuer);
}

export function parseAssetLabel(
  label: string
): Result<AssetIdentity, ConversionGraphErrorCode> {
  const value = label.trim();
  if (!value) return err("invalid_source");
  if (value.length > MAX_ASSET_LABEL_CHARS) return err("input_too_large");
  if (isSecretSeed(value)) return err("secret_key");

  const lower = value.toLowerCase();
  if (lower === "native" || lower === "xlm") return ok(nativeAsset());

  const separator = value.includes(":") ? ":" : value.includes("-") ? "-" : null;
  if (!separator) return err("invalid_source");

  const splitAt = value.indexOf(separator);
  const code = value.slice(0, splitAt).trim();
  const issuer = value.slice(splitAt + 1).trim();
  return parseCredit(code, issuer);
}

function parseCredit(
  code: string,
  issuer: string
): Result<AssetIdentity, ConversionGraphErrorCode> {
  if (!code || !ASSET_CODE.test(code)) return err("invalid_venue");
  if (isSecretSeed(issuer)) return err("secret_key");
  if (!StrKey.isValidEd25519PublicKey(issuer)) return err("invalid_venue");
  return ok(creditAsset(code, issuer));
}

export function assetsEqual(a: AssetIdentity, b: AssetIdentity): boolean {
  return a.key === b.key;
}
