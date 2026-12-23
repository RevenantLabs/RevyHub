import { StrKey } from "@stellar/stellar-sdk";
import { err, ok, type Result } from "@/core/result/result";
import type {
  AssetIdentity,
  InventoryErrorCode,
  InventoryErrorDetail,
  NetworkIdentity
} from "@/features/deployment-inventory/types";

type SchemaResult<T> = Result<T, InventoryErrorCode, InventoryErrorDetail>;

/** Whole pasted document, in characters, checked before JSON.parse. */
export const MAX_INPUT_CHARS = 256_000;

/** Upper bound on a chosen file, in bytes, checked against File.size before a read. */
export const MAX_FILE_BYTES = 256_000;

export const MAX_DEPLOYMENTS = 500;
export const MAX_INSTALLATIONS = 500;
export const MAX_SOURCE_LENGTH = 200;
export const MAX_FILE_NAME_LENGTH = 120;

/** Stellar ledger sequences are unsigned 32-bit integers. */
export const MAX_LEDGER = 4_294_967_295n;

export const NETWORK_PASSPHRASES = {
  public: "Public Global Stellar Network ; September 2015",
  testnet: "Test SDF Network ; September 2015"
} as const;

const NUL = String.fromCharCode(0);
const LEDGER = /^(0|[1-9][0-9]*)$/;
const WASM_HASH = /^[0-9a-fA-F]{64}$/;
const ASSET_CODE = /^[A-Za-z0-9]{1,12}$/;
/** Secret seed shape. Matched on the `S` prefix and alphabet, never checksum-verified. */
const SECRET_SEED = /S[A-Z2-7]{55}/;
const SECRET_TOKEN = /(?:^|[^A-Z2-7])S[A-Z2-7]{55}(?:[^A-Z2-7]|$)/;

/**
 * True when the text holds a secret seed, or starts with `S` after trimming.
 *
 * Prefix check runs first so a pasted seed is refused before any other parse.
 */
export function containsSecretKey(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  // Prefix check first: a pasted seed starts with S and is refused before any other parse.
  if (trimmed.startsWith("S")) return true;
  return SECRET_TOKEN.test(raw) || SECRET_SEED.test(raw);
}

export function displayFileName(name: string): string {
  const cleaned = name.replace(/[\u0000-\u001f\u007f]/g, "").trim();
  if (!cleaned || containsSecretKey(cleaned)) return "inventory.json";
  return cleaned.length > MAX_FILE_NAME_LENGTH ? `${cleaned.slice(0, MAX_FILE_NAME_LENGTH)}…` : cleaned;
}

/**
 * Bounds and secret checks that run before JSON.parse.
 *
 * Secret keys are rejected first and never echoed. Size is next so an oversized
 * paste never reaches the parser.
 */
export function boundRawInput(raw: string): SchemaResult<string> {
  if (containsSecretKey(raw)) return err("secret_key_rejected");
  const text = raw.trim();
  if (!text) return err("empty_input");
  if (text.length > MAX_INPUT_CHARS) return err("too_large");
  if (text.includes(NUL)) return err("invalid_json", { collection: "document", reason: "nul_byte" });
  return ok(text);
}

export function parseNetwork(value: unknown): SchemaResult<NetworkIdentity> {
  if (typeof value !== "string" || !value.trim()) {
    return err("invalid_network", { collection: "network", field: "network", reason: "missing" });
  }
  const raw = value.trim();
  if (raw.startsWith("S") || containsSecretKey(raw)) return err("secret_key_rejected");

  const lower = raw.toLowerCase();
  if (raw === NETWORK_PASSPHRASES.public || lower === "public" || lower === "mainnet") {
    return ok({ id: "public", passphrase: NETWORK_PASSPHRASES.public });
  }
  if (raw === NETWORK_PASSPHRASES.testnet || lower === "testnet") {
    return ok({ id: "testnet", passphrase: NETWORK_PASSPHRASES.testnet });
  }
  return err("invalid_network", { collection: "network", field: "network", reason: "unknown_network" });
}

export function parseLedger(value: unknown): SchemaResult<string> {
  if (typeof value === "number") {
    return err("invalid_record", { collection: "document", field: "ledger", reason: "ledger_must_be_string" });
  }
  if (typeof value !== "string" || !LEDGER.test(value)) {
    return err("invalid_record", { collection: "document", field: "ledger", reason: "invalid_ledger" });
  }
  const n = BigInt(value);
  if (n < 1n || n > MAX_LEDGER) {
    return err("invalid_record", { collection: "document", field: "ledger", reason: "ledger_out_of_range" });
  }
  return ok(value);
}

export function parseWasmHash(value: unknown): SchemaResult<string> {
  if (typeof value !== "string" || !WASM_HASH.test(value)) {
    return err("invalid_record", { collection: "document", field: "wasmHash", reason: "invalid_wasm_hash" });
  }
  return ok(value.toLowerCase());
}

export function parseContractId(value: unknown): SchemaResult<string> {
  if (typeof value !== "string" || !value) {
    return err("invalid_record", { collection: "deployments", field: "contractId", reason: "missing_contract_id" });
  }
  if (value.startsWith("S") || containsSecretKey(value)) return err("secret_key_rejected");
  if (!StrKey.isValidContract(value)) {
    return err("invalid_record", { collection: "deployments", field: "contractId", reason: "invalid_contract_id" });
  }
  return ok(value);
}

export function parseSource(value: unknown): SchemaResult<string> {
  if (typeof value !== "string") {
    return err("invalid_record", { collection: "document", field: "source", reason: "missing_source" });
  }
  const source = value.replace(/[\u0000-\u001f\u007f]/g, "").trim();
  if (!source) {
    return err("invalid_record", { collection: "document", field: "source", reason: "missing_source" });
  }
  if (source.length > MAX_SOURCE_LENGTH) {
    return err("invalid_record", { collection: "document", field: "source", reason: "source_too_long" });
  }
  if (containsSecretKey(source)) return err("secret_key_rejected");
  return ok(source);
}

export function parseAsset(value: unknown): SchemaResult<AssetIdentity> {
  if (value === "native" || value === "XLM") {
    return ok({ kind: "native", code: "XLM", issuer: null });
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return err("invalid_record", { collection: "deployments", field: "asset", reason: "invalid_asset" });
  }
  const record = value as Record<string, unknown>;
  const code = typeof record.code === "string" ? record.code : "";
  const issuer = typeof record.issuer === "string" ? record.issuer : "";
  if (issuer.startsWith("S") || containsSecretKey(issuer) || containsSecretKey(code)) {
    return err("secret_key_rejected");
  }
  if (code === "XLM" && !issuer) {
    return ok({ kind: "native", code: "XLM", issuer: null });
  }
  if (!ASSET_CODE.test(code) || !issuer || !StrKey.isValidEd25519PublicKey(issuer)) {
    return err("invalid_record", { collection: "deployments", field: "asset", reason: "invalid_asset" });
  }
  return ok({ kind: "credit", code, issuer });
}

export function parseJsonDocument(text: string): SchemaResult<unknown> {
  try {
    return ok(JSON.parse(text) as unknown);
  } catch {
    return err("invalid_json", { collection: "document", reason: "json_parse" });
  }
}
