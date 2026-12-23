import { StrKey } from "@stellar/stellar-sdk";
import { isStellarNetwork } from "@/core/network/types";
import { err, ok, type Result } from "@/core/result/result";
import type { AliasErrorCode, AliasErrorDetail, ContactIdentity, ParsedExport } from "@/features/alias-conflicts/types";

export const MAX_EXPORT_CHARS = 32_000;
export const MAX_CONTACTS = 100;
const UINT64_MAX = (1n << 64n) - 1n;
const SECRET_PATTERN = /S[A-Z2-7]{55}/i;
export const containsSecretSeed = (value: string) => SECRET_PATTERN.test(value);
const object = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
export const normalizeAlias = (alias: string) => alias.trim().normalize("NFKC").toLocaleLowerCase("en-US");

export function parseContactExport(raw: string, source: 1 | 2): Result<ParsedExport, AliasErrorCode, AliasErrorDetail> {
  const fail = (code: AliasErrorCode, field: string) => err(code, { source, field });
  if (!raw.trim()) return fail("empty_input", `export ${source}`);
  if (raw.length > MAX_EXPORT_CHARS) return fail("too_large", `export ${source}`);
  // Check raw input before parsing and never return the offending value.
  if (containsSecretSeed(raw)) return fail("secret_key", `export ${source}`);
  let parsed: unknown;
  try { parsed = JSON.parse(raw); } catch { return fail("invalid_json", `export ${source}`); }
  if (!object(parsed) || !Array.isArray(parsed.contacts)) return fail("invalid_shape", `export ${source}.contacts`);
  if (!isStellarNetwork(parsed.network)) return fail("invalid_network", `export ${source}.network`);
  if (parsed.contacts.length > MAX_CONTACTS) return fail("too_large", `export ${source}.contacts`);
  const contacts: ContactIdentity[] = [];
  for (let index = 0; index < parsed.contacts.length; index++) {
    const row = parsed.contacts[index];
    const field = (name: string) => `export ${source}.contacts[${index + 1}].${name}`;
    if (!object(row)) return fail("invalid_shape", field("row"));
    if (typeof row.alias !== "string" || !row.alias.trim() || row.alias.length > 80 || /[\u0000-\u001f\u007f]/u.test(row.alias)) return fail("invalid_alias", field("alias"));
    if (typeof row.address !== "string" || /^S/i.test(row.address) || (!StrKey.isValidEd25519PublicKey(row.address) && !StrKey.isValidMed25519PublicKey(row.address))) return fail(/^S/i.test(String(row.address)) ? "secret_key" : "invalid_address", field("address"));
    const address = row.address;
    let baseAddress = address;
    let encodedId: string | null = null;
    if (StrKey.isValidMed25519PublicKey(address)) {
      const decoded = StrKey.decodeMed25519PublicKey(address);
      baseAddress = StrKey.encodeEd25519PublicKey(decoded.subarray(0, 32));
      encodedId = new DataView(decoded.buffer, decoded.byteOffset, decoded.byteLength).getBigUint64(32).toString();
    }
    let muxedId = encodedId;
    if (row.muxedId !== undefined) {
      if (typeof row.muxedId !== "string" || !/^(0|[1-9]\d*)$/.test(row.muxedId) || BigInt(row.muxedId) > UINT64_MAX || (encodedId !== null && row.muxedId !== encodedId)) return fail("invalid_muxed_id", field("muxedId"));
      muxedId = row.muxedId;
    }
    if (row.assetIssuer !== undefined && (typeof row.assetIssuer !== "string" || !StrKey.isValidEd25519PublicKey(row.assetIssuer))) return fail(typeof row.assetIssuer === "string" && /^S/i.test(row.assetIssuer) ? "secret_key" : "invalid_address", field("assetIssuer"));
    const assetIssuer = typeof row.assetIssuer === "string" ? row.assetIssuer : null;
    const alias = row.alias;
    contacts.push({ source, row: index + 1, network: parsed.network, alias, normalizedAlias: normalizeAlias(alias), address, baseAddress, muxedId, assetIssuer, destination: `${parsed.network}:${baseAddress}:${muxedId ?? "base"}` });
  }
  return ok({ network: parsed.network, contacts });
}
