import { StrKey, xdr } from "@stellar/stellar-sdk";
import { KeyCollisionError } from "@/features/soroban-storage-key-collision-auditor/lib/sorobanStorageKeyCollisionAuditor.errors";
import {
  MAX_KEY_ENTRIES,
  containsSecretSeed,
} from "@/features/soroban-storage-key-collision-auditor/schema";
import type {
  CanonicalStorageKeyRecord,
  InvalidStorageKeyRow,
  StorageDurability,
} from "@/features/soroban-storage-key-collision-auditor/types";

const BASE64_PATTERN = /^[A-Za-z0-9+/]+={0,2}$/;

function formatScValPreview(val: xdr.ScVal, depth = 0): string {
  if (depth >= 4) return "[nested]";
  const sw = val.switch().name;
  if (sw === "scvSymbol") return `sym(${val.sym().toString("utf8")})`;
  if (sw === "scvString") return `str(${JSON.stringify(val.str().toString("utf8"))})`;
  if (sw === "scvU32") return `u32(${val.u32()})`;
  if (sw === "scvI32") return `i32(${val.i32()})`;
  if (sw === "scvU64") return `u64(${val.u64().toString()})`;
  if (sw === "scvI64") return `i64(${val.i64().toString()})`;
  if (sw === "scvBool") return `bool(${String(val.b())})`;
  if (sw === "scvVoid") return "void";
  if (sw === "scvLedgerKeyContractInstance") return "instance";
  if (sw === "scvAddress") {
    const addr = val.address();
    if (addr.switch().name === "scAddressTypeAccount") {
      return `addr(${StrKey.encodeEd25519PublicKey(addr.accountId().ed25519())})`;
    }
    if (addr.switch().name === "scAddressTypeContract") {
      return `addr(${StrKey.encodeContract(Buffer.from(addr.contractId()))})`;
    }
    return `addr(${addr.switch().name})`;
  }
  if (sw === "scvVec") {
    const items = (val.vec() ?? []).map((i) => formatScValPreview(i, depth + 1));
    return `vec([${items.join(", ")}])`;
  }
  if (sw === "scvMap") {
    const entries = (val.map() ?? []).map(
      (e) =>
        `${formatScValPreview(e.key(), depth + 1)} => ${formatScValPreview(e.val(), depth + 1)}`,
    );
    return `map({${entries.join(", ")}})`;
  }
  return sw;
}

function buildScValFromTyped(
  keyType: string,
  value: unknown,
): xdr.ScVal {
  if (keyType === "symbol") {
    if (typeof value !== "string") throw new Error("Symbol key must be string");
    return xdr.ScVal.scvSymbol(value);
  }
  if (keyType === "string") {
    if (typeof value !== "string") throw new Error("String key must be string");
    return xdr.ScVal.scvString(value);
  }
  if (keyType === "u32") {
    const num = typeof value === "number" ? value : Number(value);
    if (!Number.isInteger(num) || num < 0 || num > 0xffffffff) {
      throw new Error("Invalid u32 key");
    }
    return xdr.ScVal.scvU32(num);
  }
  if (keyType === "i32") {
    const num = typeof value === "number" ? value : Number(value);
    if (!Number.isInteger(num) || num < -2147483648 || num > 2147483647) {
      throw new Error("Invalid i32 key");
    }
    return xdr.ScVal.scvI32(num);
  }
  if (keyType === "u64") {
    const s = String(value);
    if (!/^\d+$/.test(s)) throw new Error("Invalid u64 key");
    return xdr.ScVal.scvU64(xdr.Uint64.fromString(s));
  }
  if (keyType === "address") {
    if (typeof value !== "string") throw new Error("Address must be string");
    const addrStr = value.trim();
    if (StrKey.isValidEd25519PublicKey(addrStr)) {
      return xdr.ScVal.scvAddress(
        xdr.ScAddress.scAddressTypeAccount(
          xdr.PublicKey.publicKeyTypeEd25519(
            StrKey.decodeEd25519PublicKey(addrStr),
          ),
        ),
      );
    }
    if (StrKey.isValidContract(addrStr)) {
      return xdr.ScVal.scvAddress(
        xdr.ScAddress.scAddressTypeContract(StrKey.decodeContract(addrStr)),
      );
    }
    throw new Error("Invalid Stellar G... or C... address");
  }
  if (keyType === "vec") {
    if (!Array.isArray(value)) throw new Error("Vec key requires array");
    const children = value.map((item) => {
      if (typeof item === "object" && item !== null && "keyType" in item) {
        const typed = item as { keyType: string; key: unknown };
        return buildScValFromTyped(typed.keyType, typed.key);
      }
      if (typeof item === "string") return xdr.ScVal.scvString(item);
      if (typeof item === "number") return xdr.ScVal.scvU32(item);
      throw new Error("Unsupported vec element");
    });
    return xdr.ScVal.scvVec(children);
  }
  if (keyType === "scvalXdr") {
    if (typeof value !== "string") throw new Error("scvalXdr requires base64 string");
    return xdr.ScVal.fromXDR(value.trim(), "base64");
  }
  throw new KeyCollisionError(
    "unsupported_variant",
    `Unsupported keyType: ${keyType}`,
  );
}

function canonicalizeFromLedgerKey(
  lk: xdr.LedgerKey,
  rowId: string,
  rowIndex: number,
  sourceFormat: "ledger_key_xdr" | "typed_descriptor",
): CanonicalStorageKeyRecord {
  const sw = lk.switch().name;
  if (sw === "contractData") {
    const cd = lk.contractData();
    const contractAddr = cd.contract();
    const contractId =
      contractAddr.switch().name === "scAddressTypeContract"
        ? StrKey.encodeContract(Buffer.from(contractAddr.contractId()))
        : contractAddr.switch().name === "scAddressTypeAccount"
          ? StrKey.encodeEd25519PublicKey(contractAddr.accountId().ed25519())
          : contractAddr.switch().name;

    const rawDurability = cd.durability().name;
    const keyScVal = cd.key();
    const durability: StorageDurability =
      keyScVal.switch().name === "scvLedgerKeyContractInstance"
        ? "instance"
        : rawDurability === "temporary"
          ? "temporary"
          : "persistent";

    return {
      rowId,
      rowIndex,
      canonicalXdrBase64: lk.toXDR("base64"),
      contractId,
      durability,
      keyTypeLabel: keyScVal.switch().name,
      keyDisplay: formatScValPreview(keyScVal),
      sourceFormat,
    };
  }

  if (sw === "contractCode") {
    const hashHex = Buffer.from(lk.contractCode().hash()).toString("hex");
    return {
      rowId,
      rowIndex,
      canonicalXdrBase64: lk.toXDR("base64"),
      contractId: `wasm:${hashHex.slice(0, 16)}`,
      durability: "code",
      keyTypeLabel: "contractCode",
      keyDisplay: `wasmHash(${hashHex})`,
      sourceFormat,
    };
  }

  throw new KeyCollisionError(
    "unsupported_variant",
    `Unsupported LedgerKey variant: ${sw}`,
  );
}

export interface CanonicalizedBatchResult {
  totalSubmitted: number;
  validRecords: CanonicalStorageKeyRecord[];
  invalidRows: InvalidStorageKeyRow[];
}

/**
 * Canonicalize a bounded batch (<= 100) of LedgerKey XDR strings or typed
 * (contractId, durability, key) descriptors without discarding valid entries
 * when specific rows fail decoding.
 */
export function canonicalizeStorageKeyBatch(
  batchText: string,
): CanonicalizedBatchResult {
  const trimmed = batchText.trim();
  let rawItems: unknown[];

  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      throw new KeyCollisionError("malformed_data", "JSON batch could not be parsed.");
    }
    if (Array.isArray(parsed)) {
      rawItems = parsed;
    } else if (
      typeof parsed === "object" &&
      parsed !== null &&
      Array.isArray((parsed as { keys?: unknown }).keys)
    ) {
      rawItems = (parsed as { keys: unknown[] }).keys;
    } else {
      throw new KeyCollisionError(
        "malformed_data",
        "Expected a JSON array or { keys: [...] } object.",
      );
    }
  } else {
    rawItems = trimmed
      .split(/[\r\n]+/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);
  }

  if (rawItems.length === 0) {
    throw new KeyCollisionError("empty_input", "No storage keys provided.");
  }
  if (rawItems.length > MAX_KEY_ENTRIES) {
    throw new KeyCollisionError("too_large", "Batch exceeds 100 entries.");
  }

  const validRecords: CanonicalStorageKeyRecord[] = [];
  const invalidRows: InvalidStorageKeyRow[] = [];

  for (let i = 0; i < rawItems.length; i += 1) {
    const item = rawItems[i];
    const rowIndex = i + 1;
    const defaultRowId = `row-${rowIndex}`;

    if (typeof item === "string") {
      const b64 = item.replace(/\s+/g, "");
      if (containsSecretSeed(b64)) {
        throw new KeyCollisionError("invalid_input", "Secret seeds are prohibited.");
      }
      if (!b64 || b64.length % 4 !== 0 || !BASE64_PATTERN.test(b64)) {
        invalidRows.push({
          rowId: defaultRowId,
          rowIndex,
          rawPreview: item.slice(0, 48),
          errorCode: "malformed_data",
          reason: "Invalid base64 LedgerKey XDR string.",
        });
        continue;
      }
      try {
        const lk = xdr.LedgerKey.fromXDR(b64, "base64");
        validRecords.push(
          canonicalizeFromLedgerKey(lk, defaultRowId, rowIndex, "ledger_key_xdr"),
        );
      } catch (err) {
        const code =
          err instanceof KeyCollisionError ? err.code : "malformed_data";
        invalidRows.push({
          rowId: defaultRowId,
          rowIndex,
          rawPreview: item.slice(0, 48),
          errorCode: code,
          reason:
            err instanceof Error ? err.message : "Failed to decode LedgerKey XDR.",
        });
      }
      continue;
    }

    if (typeof item === "object" && item !== null) {
      const obj = item as {
        id?: unknown;
        ledgerKeyXdr?: unknown;
        contractId?: unknown;
        durability?: unknown;
        keyType?: unknown;
        key?: unknown;
      };
      const rowId =
        typeof obj.id === "string" && obj.id.trim()
          ? obj.id.trim()
          : defaultRowId;

      if (typeof obj.ledgerKeyXdr === "string") {
        const b64 = obj.ledgerKeyXdr.replace(/\s+/g, "");
        try {
          const lk = xdr.LedgerKey.fromXDR(b64, "base64");
          validRecords.push(
            canonicalizeFromLedgerKey(lk, rowId, rowIndex, "ledger_key_xdr"),
          );
        } catch (err) {
          invalidRows.push({
            rowId,
            rowIndex,
            rawPreview: b64.slice(0, 48),
            errorCode:
              err instanceof KeyCollisionError ? err.code : "malformed_data",
            reason:
              err instanceof Error ? err.message : "Invalid ledgerKeyXdr field.",
          });
        }
        continue;
      }

      const contractId =
        typeof obj.contractId === "string" ? obj.contractId.trim() : "";
      const durabilityRaw =
        typeof obj.durability === "string"
          ? obj.durability.trim().toLowerCase()
          : "";
      const keyType =
        typeof obj.keyType === "string" ? obj.keyType.trim() : "";

      if (!StrKey.isValidContract(contractId)) {
        invalidRows.push({
          rowId,
          rowIndex,
          rawPreview: contractId || JSON.stringify(item).slice(0, 48),
          errorCode: "invalid_input",
          reason: "Invalid Soroban C... contractId.",
        });
        continue;
      }

      if (
        durabilityRaw !== "persistent" &&
        durabilityRaw !== "temporary" &&
        durabilityRaw !== "instance"
      ) {
        invalidRows.push({
          rowId,
          rowIndex,
          rawPreview: durabilityRaw || JSON.stringify(item).slice(0, 48),
          errorCode: "invalid_input",
          reason:
            "Durability must be persistent, temporary, or instance.",
        });
        continue;
      }

      try {
        const scVal =
          durabilityRaw === "instance"
            ? xdr.ScVal.scvLedgerKeyContractInstance()
            : buildScValFromTyped(keyType, obj.key);

        const xdrDurability =
          durabilityRaw === "temporary"
            ? xdr.ContractDataDurability.temporary()
            : xdr.ContractDataDurability.persistent();

        const lk = xdr.LedgerKey.contractData(
          new xdr.LedgerKeyContractData({
            contract: xdr.ScAddress.scAddressTypeContract(
              StrKey.decodeContract(contractId),
            ),
            key: scVal,
            durability: xdrDurability,
          }),
        );

        validRecords.push(
          canonicalizeFromLedgerKey(lk, rowId, rowIndex, "typed_descriptor"),
        );
      } catch (err) {
        invalidRows.push({
          rowId,
          rowIndex,
          rawPreview: JSON.stringify(item).slice(0, 48),
          errorCode:
            err instanceof KeyCollisionError ? err.code : "malformed_data",
          reason:
            err instanceof Error ? err.message : "Invalid typed key descriptor.",
        });
      }
      continue;
    }

    invalidRows.push({
      rowId: defaultRowId,
      rowIndex,
      rawPreview: String(item).slice(0, 48),
      errorCode: "malformed_data",
      reason: "Batch entry must be an XDR string or descriptor object.",
    });
  }

  if (validRecords.length === 0 && invalidRows.length > 0) {
    throw new KeyCollisionError(
      invalidRows[0].errorCode,
      "No valid storage keys remained after validation.",
    );
  }

  return {
    totalSubmitted: rawItems.length,
    validRecords,
    invalidRows,
  };
}
