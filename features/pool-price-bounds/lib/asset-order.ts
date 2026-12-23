import { Asset, StrKey } from "@stellar/stellar-sdk";
import { issuerStartsWithSecret } from "@/features/pool-price-bounds/lib/secret-guard";
import type { ParsedAsset } from "@/features/pool-price-bounds/types";

const CREDIT_CODE = /^[A-Za-z0-9]{1,12}$/;

export function parseAssetLabel(raw: unknown): ParsedAsset | null {
  if (typeof raw === "string") {
    const value = raw.trim();
    if (value === "native" || value.toLowerCase() === "xlm") {
      return { kind: "native", code: "native", issuer: null, canonical: "native" };
    }
    const [code, issuer] = value.split(":");
    return parseCredit(code, issuer);
  }

  if (!raw || typeof raw !== "object") return null;
  const record = raw as {
    asset?: unknown;
    asset_type?: unknown;
    assetType?: unknown;
    asset_code?: unknown;
    assetCode?: unknown;
    asset_issuer?: unknown;
    assetIssuer?: unknown;
  };

  if (typeof record.asset === "string") return parseAssetLabel(record.asset);

  const type = record.asset_type ?? record.assetType;
  if (type === "native") {
    return { kind: "native", code: "native", issuer: null, canonical: "native" };
  }

  const code = record.asset_code ?? record.assetCode;
  const issuer = record.asset_issuer ?? record.assetIssuer;
  if (typeof code !== "string") return null;
  if (typeof issuer !== "string") return null;
  return parseCredit(code, issuer);
}

function parseCredit(code: string | undefined, issuer: string | undefined): ParsedAsset | null {
  if (!code || !issuer) return null;
  const trimmedCode = code.trim();
  const trimmedIssuer = issuer.trim();
  if (!CREDIT_CODE.test(trimmedCode)) return null;
  if (issuerStartsWithSecret(trimmedIssuer)) return null;
  if (!StrKey.isValidEd25519PublicKey(trimmedIssuer)) return null;
  return {
    kind: "credit",
    code: trimmedCode,
    issuer: trimmedIssuer,
    canonical: `${trimmedCode}:${trimmedIssuer}`
  };
}

export function toSdkAsset(asset: ParsedAsset): Asset {
  return asset.kind === "native" ? Asset.native() : new Asset(asset.code, asset.issuer as string);
}

/** Protocol order: assetA must be strictly less than assetB. */
export function compareCanonical(left: ParsedAsset, right: ParsedAsset): number {
  return Asset.compare(toSdkAsset(left), toSdkAsset(right));
}
