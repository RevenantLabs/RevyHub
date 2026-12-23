import { StrKey, xdr } from "@stellar/stellar-sdk";
import { Buffer } from "buffer";
import { ok } from "@/core/result/result";
import {
  addUint,
  type BoundResult,
  compareUint,
  fail,
  mulUint
} from "@/features/storage-trends/lib/bounds";
import type {
  Durability,
  ExcludedEntry,
  GroupedEntries,
  MeasuredEntry,
  ParsedExportDocument,
  RawExportEntry,
  RentRate,
  SnapshotMeasurement
} from "@/features/storage-trends/types";

function decodeBase64(value: string): Uint8Array | null {
  try {
    const bytes = Buffer.from(value, "base64");
    if (bytes.length === 0) return null;
    if (bytes.toString("base64") !== value) return null;
    return bytes;
  } catch {
    return null;
  }
}

function durabilityName(value: xdr.ContractDataDurability): Durability | null {
  const name = value.name;
  if (name === "persistent") return "persistent";
  if (name === "temporary") return "temporary";
  return null;
}

function keyLabel(scVal: xdr.ScVal): string {
  try {
    const kind = scVal.switch().name;
    if (kind === "scvSymbol") {
      const symbol = scVal.sym().toString();
      return symbol.length > 64 ? `${symbol.slice(0, 64)}…` : symbol;
    }
    if (kind === "scvString") {
      const text = scVal.str().toString();
      return text.length > 64 ? `${text.slice(0, 64)}…` : text;
    }
    if (kind === "scvLedgerKeyContractInstance") return "contract_instance";
    return kind;
  } catch {
    return "key";
  }
}

function contractIdFromAddress(address: xdr.ScAddress): string | null {
  try {
    if (address.switch().name !== "scAddressTypeContract") return null;
    return StrKey.encodeContract(address.contractId());
  } catch {
    return null;
  }
}

interface DecodedContractEntry {
  contractId: string;
  durability: Durability;
  canonicalKey: string;
  keyLabel: string;
  encodedBytes: string;
  lastModifiedLedgerSeq: string;
}

function decodeContractData(
  entry: RawExportEntry,
  path: string,
  snapshotLedger: string
): BoundResult<DecodedContractEntry | { excluded: ExcludedEntry }> {
  const keyBytes = decodeBase64(entry.ledgerKeyXdr);
  const entryBytes = decodeBase64(entry.ledgerEntryXdr);
  if (!keyBytes) return fail("invalid_entry", `${path}.ledgerKeyXdr`);
  if (!entryBytes) return fail("invalid_entry", `${path}.ledgerEntryXdr`);

  let ledgerKey: xdr.LedgerKey;
  try {
    ledgerKey = xdr.LedgerKey.fromXDR(entry.ledgerKeyXdr, "base64");
  } catch {
    return fail("invalid_entry", `${path}.ledgerKeyXdr`);
  }

  const keyKind = ledgerKey.switch().name;
  if (keyKind === "ttl") {
    return ok({ excluded: { reason: "ttl", sourcePath: path, kind: "ttl" } });
  }
  if (keyKind !== "contractData") {
    return ok({ excluded: { reason: "non_contract_data", sourcePath: path, kind: keyKind } });
  }

  let ledgerEntry: xdr.LedgerEntry;
  try {
    ledgerEntry = xdr.LedgerEntry.fromXDR(entry.ledgerEntryXdr, "base64");
  } catch {
    return fail("invalid_entry", `${path}.ledgerEntryXdr`);
  }

  if (ledgerEntry.data().switch().name !== "contractData") {
    return fail("ledger_identity_mismatch", `${path}.ledgerEntryXdr`);
  }

  const keyData = ledgerKey.contractData();
  const entryData = ledgerEntry.data().contractData();
  const keyContract = contractIdFromAddress(keyData.contract());
  const entryContract = contractIdFromAddress(entryData.contract());
  if (!keyContract || !entryContract || keyContract !== entryContract) {
    return fail("ledger_identity_mismatch", `${path}`);
  }

  const keyDurability = durabilityName(keyData.durability());
  const entryDurability = durabilityName(entryData.durability());
  if (!keyDurability || !entryDurability) {
    return fail("unsupported_variant", `${path}.durability`);
  }
  if (keyDurability !== entryDurability) {
    return fail("ledger_identity_mismatch", `${path}.durability`);
  }

  let canonicalKey: string;
  let entryCanonical: string;
  try {
    canonicalKey = keyData.key().toXDR("base64");
    entryCanonical = entryData.key().toXDR("base64");
  } catch {
    return fail("invalid_entry", `${path}.ledgerKeyXdr`);
  }
  if (canonicalKey !== entryCanonical) {
    return fail("ledger_identity_mismatch", `${path}.key`);
  }

  const measured = String(entryBytes.length);
  if (entry.encodedBytes !== undefined && entry.encodedBytes !== measured) {
    return fail("invalid_encoded_length", `${path}.encodedBytes`);
  }

  const lastModified = String(ledgerEntry.lastModifiedLedgerSeq());
  if (compareUint(lastModified, snapshotLedger) > 0) {
    return fail("ledger_identity_mismatch", `${path}.lastModifiedLedgerSeq`);
  }

  return ok({
    contractId: keyContract,
    durability: keyDurability,
    canonicalKey,
    keyLabel: keyLabel(keyData.key()),
    encodedBytes: measured,
    lastModifiedLedgerSeq: lastModified
  });
}

function groupKey(entry: MeasuredEntry): string {
  return `${entry.contractId}|${entry.durability}|${entry.canonicalKey}`;
}

/**
 * Validates ledger identity and encoded entry lengths, then groups surviving
 * contract-data rows by contract, durability and canonical key.
 */
export function measureSnapshots(
  document: ParsedExportDocument
): BoundResult<{ snapshots: SnapshotMeasurement[]; exclusions: ExcludedEntry[] }> {
  const snapshots: SnapshotMeasurement[] = [];
  const exclusions: ExcludedEntry[] = [];

  for (let s = 0; s < document.snapshots.length; s += 1) {
    const snapshot = document.snapshots[s];
    const path = `snapshots[${s}]`;
    const seen = new Map<string, string>();
    const measured: MeasuredEntry[] = [];
    const missingPageIndexes: number[] = [];
    const present = new Set<number>();

    for (let p = 0; p < snapshot.pages.length; p += 1) {
      const page = snapshot.pages[p];
      present.add(page.index);
      if (page.missing) {
        missingPageIndexes.push(page.index);
        continue;
      }
      for (let e = 0; e < page.entries.length; e += 1) {
        const entryPath = `${path}.pages[${p}].entries[${e}]`;
        const decoded = decodeContractData(page.entries[e], entryPath, snapshot.ledgerSeq);
        if (!decoded.ok) return decoded;
        if ("excluded" in decoded.value) {
          exclusions.push(decoded.value.excluded);
          continue;
        }
        const row = decoded.value;
        if (document.contractId && row.contractId !== document.contractId) {
          exclusions.push({
            reason: "other_contract",
            sourcePath: entryPath,
            kind: "contractData"
          });
          continue;
        }
        const identity = groupKey({
          ...row,
          ledgerKeyXdr: page.entries[e].ledgerKeyXdr,
          sourcePath: entryPath
        });
        const previousPath = seen.get(identity);
        if (previousPath) {
          return fail("ledger_identity_mismatch", entryPath);
        }
        seen.set(identity, entryPath);
        measured.push({
          ...row,
          ledgerKeyXdr: page.entries[e].ledgerKeyXdr,
          sourcePath: entryPath
        });
      }
    }

    for (let index = 0; index < snapshot.expectedPageCount; index += 1) {
      if (!present.has(index) && !missingPageIndexes.includes(index)) {
        missingPageIndexes.push(index);
      }
    }
    missingPageIndexes.sort((a, b) => a - b);

    const groups = groupMeasured(measured);
    let observed = "0";
    for (const entry of measured) observed = addUint(observed, entry.encodedBytes);

    snapshots.push({
      ledgerSeq: snapshot.ledgerSeq,
      complete: snapshot.complete && missingPageIndexes.length === 0,
      expectedPageCount: snapshot.expectedPageCount,
      presentPageCount: present.size - missingPageIndexes.filter((index) => present.has(index)).length,
      missingPageIndexes,
      observedEncodedBytes: observed,
      entryCount: measured.length,
      rentEstimateStroops: rentFor(observed, document.rent),
      groups
    });
  }

  return ok({ snapshots, exclusions });
}

function groupMeasured(entries: MeasuredEntry[]): GroupedEntries[] {
  const map = new Map<string, GroupedEntries>();
  for (const entry of entries) {
    const key = `${entry.contractId}|${entry.durability}`;
    const existing = map.get(key);
    if (existing) {
      existing.entries.push(entry);
      existing.encodedBytes = addUint(existing.encodedBytes, entry.encodedBytes);
    } else {
      map.set(key, {
        contractId: entry.contractId,
        durability: entry.durability,
        encodedBytes: entry.encodedBytes,
        entries: [entry]
      });
    }
  }
  for (const group of map.values()) {
    group.entries.sort((a, b) => a.canonicalKey.localeCompare(b.canonicalKey));
  }
  return [...map.values()].sort((a, b) => {
    const byContract = a.contractId.localeCompare(b.contractId);
    if (byContract !== 0) return byContract;
    return a.durability.localeCompare(b.durability);
  });
}

function rentFor(encodedBytes: string, rent: RentRate | null): string | null {
  if (!rent) return null;
  return mulUint(encodedBytes, rent.stroopsPerEncodedByte);
}

/** Flatten grouped entries for identity lookup across snapshots. */
export function indexEntries(snapshot: SnapshotMeasurement): Map<string, MeasuredEntry> {
  const map = new Map<string, MeasuredEntry>();
  for (const group of snapshot.groups) {
    for (const entry of group.entries) {
      map.set(groupKey(entry), entry);
    }
  }
  return map;
}
