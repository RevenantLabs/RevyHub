import { Address, StrKey, xdr } from "@stellar/stellar-sdk";
import { err, ok, type Result } from "@/core/result/result";
import {
  MAX_BYTES,
  MAX_COLLECTION_ITEMS,
  MAX_DEPTH,
  MAX_STRING_CHARS,
  MAX_SYMBOL_CHARS
} from "@/features/return-value-diff/lib/limits";
import type {
  CaptureSide,
  Exclusion,
  IntegerKind,
  MapEntry,
  ReturnValueDiffErrorCode,
  ReturnValueDiffErrorDetail,
  TypedValue
} from "@/features/return-value-diff/types";

type DecodeResult<T> = Result<T, ReturnValueDiffErrorCode, ReturnValueDiffErrorDetail>;

const INTEGER_TAGS: Record<string, IntegerKind> = {
  scvU32: "u32",
  scvI32: "i32",
  scvU64: "u64",
  scvI64: "i64",
  scvU128: "u128",
  scvI128: "i128",
  scvU256: "u256",
  scvI256: "i256",
  scvTimepoint: "timepoint",
  scvDuration: "duration"
};

const INTEGER_RANGE: Record<IntegerKind, { min: bigint; max: bigint }> = {
  u32: { min: 0n, max: 4_294_967_295n },
  i32: { min: -2_147_483_648n, max: 2_147_483_647n },
  u64: { min: 0n, max: 18_446_744_073_709_551_615n },
  i64: { min: -9_223_372_036_854_775_808n, max: 9_223_372_036_854_775_807n },
  u128: { min: 0n, max: (1n << 128n) - 1n },
  i128: { min: -(1n << 127n), max: (1n << 127n) - 1n },
  u256: { min: 0n, max: (1n << 256n) - 1n },
  i256: { min: -(1n << 255n), max: (1n << 255n) - 1n },
  timepoint: { min: 0n, max: 18_446_744_073_709_551_615n },
  duration: { min: 0n, max: 18_446_744_073_709_551_615n }
};

const UNSUPPORTED_TAGS = new Set([
  "scvContractInstance",
  "scvLedgerKeyContractInstance",
  "scvLedgerKeyNonce"
]);

const BASE64 = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;

export interface DecodeContext {
  field: CaptureSide;
  exclusions: Exclusion[];
}

function fail(
  ctx: DecodeContext,
  code: ReturnValueDiffErrorCode,
  path: string
): DecodeResult<never> {
  return err(code, { field: ctx.field, path });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Canonical identity of a typed value, used as a map key and for equality. */
export function canonicalTyped(value: TypedValue): string {
  switch (value.kind) {
    case "bool":
      return `bool:${value.value ? "1" : "0"}`;
    case "void":
      return "void";
    case "bytes":
      return `bytes:${value.hex}`;
    case "string":
      return `string:${value.value}`;
    case "symbol":
      return `symbol:${value.value}`;
    case "address":
      return `address:${value.value}`;
    case "error":
      return `error:${value.code}`;
    case "vec":
      return `vec:[${value.items.map(canonicalTyped).join(",")}]`;
    case "map":
      return `map:{${sortedEntries(value.entries)
        .map((entry) => `${canonicalTyped(entry.key)}=>${canonicalTyped(entry.value)}`)
        .join(",")}}`;
    case "unsupported":
      return `unsupported:${value.typeName}`;
    default:
      return `${value.kind}:${value.value}`;
  }
}

export function sortedEntries(entries: MapEntry[]): MapEntry[] {
  return [...entries].sort((left, right) =>
    canonicalTyped(left.key).localeCompare(canonicalTyped(right.key))
  );
}

export function typeNameOf(value: TypedValue): string {
  return value.kind === "unsupported" ? value.typeName : value.kind;
}

function parseInteger(
  raw: unknown,
  kind: IntegerKind,
  ctx: DecodeContext,
  path: string
): DecodeResult<string> {
  let text: string;
  if (typeof raw === "string") {
    text = raw.trim();
  } else if (typeof raw === "number") {
    // Floats are never used: only JSON integers that fit in a safe integer.
    if (!Number.isInteger(raw) || !Number.isSafeInteger(raw)) {
      return fail(ctx, "out_of_range", path);
    }
    text = String(raw);
  } else if (typeof raw === "bigint") {
    text = raw.toString();
  } else {
    return fail(ctx, "invalid_scval", path);
  }

  if (!/^-?(0|[1-9][0-9]*)$/.test(text)) return fail(ctx, "invalid_scval", path);
  let parsed: bigint;
  try {
    parsed = BigInt(text);
  } catch {
    return fail(ctx, "invalid_scval", path);
  }
  const range = INTEGER_RANGE[kind];
  if (parsed < range.min || parsed > range.max) return fail(ctx, "out_of_range", path);
  return ok(parsed.toString());
}

function decodeBytes(raw: unknown, ctx: DecodeContext, path: string): DecodeResult<string> {
  if (typeof raw !== "string") return fail(ctx, "invalid_scval", path);
  const trimmed = raw.trim();
  const hex = trimmed.startsWith("0x") || trimmed.startsWith("0X") ? trimmed.slice(2) : trimmed;
  if (/^[0-9a-fA-F]*$/.test(hex) && hex.length % 2 === 0) {
    if (hex.length / 2 > MAX_BYTES) return fail(ctx, "too_many", path);
    return ok(hex.toLowerCase());
  }
  const compact = trimmed.replace(/\s/g, "");
  if (!BASE64.test(compact)) return fail(ctx, "invalid_scval", path);
  try {
    const bytes = Buffer.from(compact, "base64");
    if (bytes.toString("base64") !== compact) return fail(ctx, "invalid_scval", path);
    if (bytes.length > MAX_BYTES) return fail(ctx, "too_many", path);
    return ok(bytes.toString("hex"));
  } catch {
    return fail(ctx, "invalid_scval", path);
  }
}

function decodeAddress(raw: unknown, ctx: DecodeContext, path: string): DecodeResult<string> {
  if (typeof raw !== "string") return fail(ctx, "invalid_scval", path);
  const address = raw.trim();
  if (StrKey.isValidEd25519PublicKey(address) || StrKey.isValidContract(address)) {
    return ok(address);
  }
  return fail(ctx, "invalid_scval", path);
}

function limbsToUnsigned(limbs: bigint[]): bigint {
  return limbs.reduce((acc, limb) => (acc << 64n) + BigInt.asUintN(64, limb), 0n);
}

function unsignedToDecimal(value: bigint): string {
  return value.toString();
}

function signedFromLimbs(limbs: bigint[], bits: number): string {
  return BigInt.asIntN(bits, limbsToUnsigned(limbs)).toString();
}

function decodeXdrValue(
  value: xdr.ScVal,
  ctx: DecodeContext,
  path: string,
  depth: number
): DecodeResult<TypedValue> {
  if (depth > MAX_DEPTH) return fail(ctx, "too_deep", path);

  const name = value.switch().name;
  switch (name) {
    case "scvBool":
      return ok({ kind: "bool", value: Boolean(value.b()) });
    case "scvVoid":
      return ok({ kind: "void" });
    case "scvU32":
      return ok({ kind: "u32", value: String(value.u32()) });
    case "scvI32":
      return ok({ kind: "i32", value: String(value.i32()) });
    case "scvU64":
      return ok({ kind: "u64", value: value.u64().toString() });
    case "scvI64":
      return ok({ kind: "i64", value: value.i64().toString() });
    case "scvTimepoint":
      return ok({ kind: "timepoint", value: value.timepoint().toString() });
    case "scvDuration":
      return ok({ kind: "duration", value: value.duration().toString() });
    case "scvU128": {
      const parts = value.u128();
      return ok({
        kind: "u128",
        value: unsignedToDecimal(limbsToUnsigned([BigInt(parts.hi().toString()), BigInt(parts.lo().toString())]))
      });
    }
    case "scvI128": {
      const parts = value.i128();
      return ok({
        kind: "i128",
        value: signedFromLimbs([BigInt(parts.hi().toString()), BigInt(parts.lo().toString())], 128)
      });
    }
    case "scvU256": {
      const parts = value.u256();
      return ok({
        kind: "u256",
        value: unsignedToDecimal(
          limbsToUnsigned([
            BigInt(parts.hiHi().toString()),
            BigInt(parts.hiLo().toString()),
            BigInt(parts.loHi().toString()),
            BigInt(parts.loLo().toString())
          ])
        )
      });
    }
    case "scvI256": {
      const parts = value.i256();
      return ok({
        kind: "i256",
        value: signedFromLimbs(
          [
            BigInt(parts.hiHi().toString()),
            BigInt(parts.hiLo().toString()),
            BigInt(parts.loHi().toString()),
            BigInt(parts.loLo().toString())
          ],
          256
        )
      });
    }
    case "scvBytes": {
      const bytes = Buffer.from(value.bytes());
      if (bytes.length > MAX_BYTES) return fail(ctx, "too_many", path);
      return ok({ kind: "bytes", hex: bytes.toString("hex") });
    }
    case "scvString": {
      const text = value.str().toString();
      if (text.length > MAX_STRING_CHARS) return fail(ctx, "too_many", path);
      return ok({ kind: "string", value: text });
    }
    case "scvSymbol": {
      const text = value.sym().toString();
      if (text.length > MAX_SYMBOL_CHARS) return fail(ctx, "too_many", path);
      return ok({ kind: "symbol", value: text });
    }
    case "scvAddress": {
      try {
        return ok({ kind: "address", value: Address.fromScVal(value).toString() });
      } catch {
        return fail(ctx, "invalid_scval", path);
      }
    }
    case "scvError":
      return ok({ kind: "error", code: value.error().switch().name });
    case "scvVec": {
      const items = value.vec() ?? [];
      if (items.length > MAX_COLLECTION_ITEMS) return fail(ctx, "too_many", path);
      const decoded: TypedValue[] = [];
      for (let index = 0; index < items.length; index += 1) {
        const child = decodeXdrValue(items[index], ctx, `${path}[${index}]`, depth + 1);
        if (!child.ok) return child;
        decoded.push(child.value);
      }
      return ok({ kind: "vec", items: decoded });
    }
    case "scvMap": {
      const entries = value.map() ?? [];
      if (entries.length > MAX_COLLECTION_ITEMS) return fail(ctx, "too_many", path);
      const decoded: MapEntry[] = [];
      const seen = new Set<string>();
      for (let index = 0; index < entries.length; index += 1) {
        const entry = entries[index];
        const key = decodeXdrValue(entry.key(), ctx, `${path}{${index}}.key`, depth + 1);
        if (!key.ok) return key;
        const val = decodeXdrValue(entry.val(), ctx, `${path}{${index}}.val`, depth + 1);
        if (!val.ok) return val;
        const identity = canonicalTyped(key.value);
        if (seen.has(identity)) return fail(ctx, "duplicate_map_key", `${path}{${index}}.key`);
        seen.add(identity);
        decoded.push({ key: key.value, value: val.value });
      }
      return ok({ kind: "map", entries: decoded });
    }
    default:
      ctx.exclusions.push({ path, reason: "unsupported_variant", typeName: name });
      return ok({ kind: "unsupported", typeName: name });
  }
}

function canonicalBase64(raw: string): Buffer | null {
  const compact = raw.replace(/\s/g, "");
  if (!compact || !BASE64.test(compact)) return null;
  const bytes = Buffer.from(compact, "base64");
  return bytes.toString("base64") === compact ? bytes : null;
}

/** Decode a base64 ScVal XDR blob with the same bounds as JSON. */
export function decodeScValXdr(
  raw: string,
  ctx: DecodeContext,
  path = "$"
): DecodeResult<TypedValue> {
  const bytes = canonicalBase64(raw);
  if (!bytes) return fail(ctx, "invalid_scval", path);
  try {
    const value = xdr.ScVal.fromXDR(bytes);
    if (!value.toXDR().equals(bytes)) return fail(ctx, "invalid_scval", path);
    return decodeXdrValue(value, ctx, path, 0);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (/unknown \w+ member for value/.test(message) || /Bad union switch/.test(message)) {
      ctx.exclusions.push({ path, reason: "unsupported_variant", typeName: "unknown" });
      return ok({ kind: "unsupported", typeName: "unknown" });
    }
    return fail(ctx, "invalid_scval", path);
  }
}

function singleTag(record: Record<string, unknown>): string | null {
  const keys = Object.keys(record);
  return keys.length === 1 ? keys[0] : null;
}

/** Decode tagged ScVal JSON with bounded recursion. */
export function decodeScValJson(
  raw: unknown,
  ctx: DecodeContext,
  path = "$",
  depth = 0
): DecodeResult<TypedValue> {
  if (depth > MAX_DEPTH) return fail(ctx, "too_deep", path);

  if (typeof raw === "string") {
    return decodeScValXdr(raw, ctx, path);
  }

  if (!isRecord(raw)) return fail(ctx, "invalid_scval", path);

  const tag = singleTag(raw);
  if (!tag) return fail(ctx, "invalid_scval", path);
  const payload = raw[tag];

  if (tag === "scvBool") {
    if (typeof payload !== "boolean") return fail(ctx, "invalid_scval", path);
    return ok({ kind: "bool", value: payload });
  }
  if (tag === "scvVoid") return ok({ kind: "void" });

  const integerKind = INTEGER_TAGS[tag];
  if (integerKind) {
    const parsed = parseInteger(payload, integerKind, ctx, path);
    if (!parsed.ok) return parsed;
    return ok({ kind: integerKind, value: parsed.value });
  }

  if (tag === "scvBytes") {
    const hex = decodeBytes(payload, ctx, path);
    if (!hex.ok) return hex;
    return ok({ kind: "bytes", hex: hex.value });
  }
  if (tag === "scvString") {
    if (typeof payload !== "string") return fail(ctx, "invalid_scval", path);
    if (payload.length > MAX_STRING_CHARS) return fail(ctx, "too_many", path);
    return ok({ kind: "string", value: payload });
  }
  if (tag === "scvSymbol") {
    if (typeof payload !== "string") return fail(ctx, "invalid_scval", path);
    if (payload.length > MAX_SYMBOL_CHARS) return fail(ctx, "too_many", path);
    return ok({ kind: "symbol", value: payload });
  }
  if (tag === "scvAddress") {
    const address = decodeAddress(payload, ctx, path);
    if (!address.ok) return address;
    return ok({ kind: "address", value: address.value });
  }
  if (tag === "scvError") {
    if (typeof payload !== "string" || !payload.trim()) return fail(ctx, "invalid_scval", path);
    return ok({ kind: "error", code: payload.trim() });
  }
  if (tag === "scvVec") {
    if (!Array.isArray(payload)) return fail(ctx, "invalid_scval", path);
    if (payload.length > MAX_COLLECTION_ITEMS) return fail(ctx, "too_many", path);
    const items: TypedValue[] = [];
    for (let index = 0; index < payload.length; index += 1) {
      const child = decodeScValJson(payload[index], ctx, `${path}[${index}]`, depth + 1);
      if (!child.ok) return child;
      items.push(child.value);
    }
    return ok({ kind: "vec", items });
  }
  if (tag === "scvMap") {
    if (!Array.isArray(payload)) return fail(ctx, "invalid_scval", path);
    if (payload.length > MAX_COLLECTION_ITEMS) return fail(ctx, "too_many", path);
    const entries: MapEntry[] = [];
    const seen = new Set<string>();
    for (let index = 0; index < payload.length; index += 1) {
      const entry = payload[index];
      if (!isRecord(entry)) return fail(ctx, "invalid_scval", `${path}{${index}}`);
      const keyRaw = "key" in entry ? entry.key : undefined;
      const valRaw = "val" in entry ? entry.val : "value" in entry ? entry.value : undefined;
      const key = decodeScValJson(keyRaw, ctx, `${path}{${index}}.key`, depth + 1);
      if (!key.ok) return key;
      const val = decodeScValJson(valRaw, ctx, `${path}{${index}}.val`, depth + 1);
      if (!val.ok) return val;
      const identity = canonicalTyped(key.value);
      if (seen.has(identity)) return fail(ctx, "duplicate_map_key", `${path}{${index}}.key`);
      seen.add(identity);
      entries.push({ key: key.value, value: val.value });
    }
    return ok({ kind: "map", entries });
  }

  if (UNSUPPORTED_TAGS.has(tag) || tag.startsWith("scv")) {
    ctx.exclusions.push({ path, reason: "unsupported_variant", typeName: tag });
    return ok({ kind: "unsupported", typeName: tag });
  }

  return fail(ctx, "invalid_scval", path);
}

export function looksLikeScValJson(raw: unknown): boolean {
  if (!isRecord(raw)) return false;
  const tag = singleTag(raw);
  return Boolean(tag && (tag.startsWith("scv") || tag in INTEGER_TAGS));
}

export function collectUnsupported(value: TypedValue, path: string, into: Exclusion[]): void {
  if (value.kind === "unsupported") {
    if (!into.some((item) => item.path === path && item.typeName === value.typeName)) {
      into.push({ path, reason: "unsupported_variant", typeName: value.typeName });
    }
    return;
  }
  if (value.kind === "vec") {
    value.items.forEach((item, index) => collectUnsupported(item, `${path}[${index}]`, into));
    return;
  }
  if (value.kind === "map") {
    value.entries.forEach((entry, index) => {
      collectUnsupported(entry.key, `${path}{${index}}.key`, into);
      collectUnsupported(entry.value, `${path}{${index}}.val`, into);
    });
  }
}
