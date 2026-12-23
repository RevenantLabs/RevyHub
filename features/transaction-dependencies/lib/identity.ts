import { StrKey } from "@stellar/stellar-sdk";
import { err, ok, type Result } from "@/core/result/result";
import { startsWithSecretPrefix } from "@/features/transaction-dependencies/lib/secrets";
import type { AssetIdentity } from "@/features/transaction-dependencies/types";

const AMOUNT_SHAPE = /^\d+(\.\d+)?$/;
const ASSET_CODE_SHAPE = /^[A-Za-z0-9]{1,12}$/;
const STROOPS_PER_UNIT = 10_000_000n;
const MAX_STROOPS = 9_223_372_036_854_775_807n;

export type IdentityFailure = "secret" | "invalid";

/**
 * Accepts a `G…` account id. A value starting with `S` is rejected on the
 * prefix alone, before any checksum work, and is never returned.
 */
export function parseAccountId(raw: unknown): Result<string, IdentityFailure> {
  if (typeof raw !== "string") return err("invalid");
  const value = raw.trim();
  if (!value) return err("invalid");
  if (startsWithSecretPrefix(value)) return err("secret");
  if (!StrKey.isValidEd25519PublicKey(value)) return err("invalid");
  return ok(value);
}

export function toStroops(amount: string): bigint {
  const [whole, fraction = ""] = amount.split(".");
  return BigInt(whole || "0") * STROOPS_PER_UNIT + BigInt(fraction.padEnd(7, "0").slice(0, 7));
}

/**
 * Validates a Stellar amount as a decimal string with at most 7 places.
 *
 * Amounts stay strings so a later `Number` conversion cannot round an eighth
 * decimal or lose an integer past the safe range.
 */
export function parseAmount(
  raw: unknown,
  { allowZero = false }: { allowZero?: boolean } = {}
): Result<string, "invalid"> {
  if (typeof raw !== "string") return err("invalid");
  const value = raw.trim();
  if (!AMOUNT_SHAPE.test(value)) return err("invalid");
  const [, fraction = ""] = value.split(".");
  if (fraction.length > 7) return err("invalid");
  const stroops = toStroops(value);
  if (stroops < 0n) return err("invalid");
  if (!allowZero && stroops === 0n) return err("invalid");
  if (stroops > MAX_STROOPS) return err("invalid");
  return ok(value);
}

export function nativeAsset(): AssetIdentity {
  return { key: "native", code: "XLM", issuer: null, isNative: true };
}

export function issuedAsset(code: string, issuer: string): AssetIdentity {
  return { key: `${code}:${issuer}`, code, issuer, isNative: false };
}

/**
 * Reads an asset object from a decoded draft.
 *
 * Native lumens are `{ "code": "XLM" }` or `{ "type": "native" }`. An issued
 * asset always carries both code and issuer so two assets sharing a code stay
 * distinct.
 */
export function parseAsset(raw: unknown): Result<AssetIdentity, IdentityFailure> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return err("invalid");
  const record = raw as Record<string, unknown>;

  if (record.type === "native" || record.code === "XLM") {
    if (record.issuer !== undefined && record.issuer !== null && record.issuer !== "") {
      return err("invalid");
    }
    return ok(nativeAsset());
  }

  if (typeof record.code !== "string" || !ASSET_CODE_SHAPE.test(record.code.trim())) {
    return err("invalid");
  }

  const issuer = parseAccountId(record.issuer);
  if (!issuer.ok) return issuer;
  return ok(issuedAsset(record.code.trim(), issuer.value));
}

export function artifactKey(artifact: { kind: string; account: string; assetKey?: string }): string {
  if (artifact.kind === "account") return `account:${artifact.account}`;
  return `trustline:${artifact.account}:${artifact.assetKey ?? ""}`;
}
