import { StrKey } from "@stellar/stellar-sdk";
import { ok } from "@/core/result/result";
import {
  MAX_ENTRIES_PER_PAGE,
  MAX_PAGES_PER_SNAPSHOT,
  MAX_SNAPSHOTS,
  MAX_TOTAL_ENTRIES,
  MAX_XDR_CHARS,
  type BoundResult,
  compareUint,
  fail,
  isLedgerSeq,
  parseExactUint
} from "@/features/storage-trends/lib/bounds";
import {
  FORMAT_V1,
  type ParsedExportDocument,
  type RawExportEntry,
  type RawExportPage,
  type RawExportSnapshot,
  type RentRate
} from "@/features/storage-trends/types";

const BASE64 = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function readXdrField(record: Record<string, unknown>, names: string[], path: string): BoundResult<string> {
  for (const name of names) {
    const value = record[name];
    if (value === undefined) continue;
    if (typeof value !== "string") return fail("invalid_entry", `${path}.${name}`);
    const compact = value.replace(/\s+/g, "");
    if (!compact) return fail("invalid_entry", `${path}.${name}`);
    if (compact.length > MAX_XDR_CHARS) return fail("input_too_large", `${path}.${name}`);
    if (compact.length % 4 !== 0 || !BASE64.test(compact)) return fail("invalid_entry", `${path}.${name}`);
    return ok(compact);
  }
  return fail("invalid_entry", `${path}.${names[0]}`);
}

function parseEntry(value: unknown, path: string): BoundResult<RawExportEntry> {
  const record = asRecord(value);
  if (!record) return fail("invalid_entry", path);

  const ledgerKeyXdr = readXdrField(record, ["ledgerKeyXdr", "key"], path);
  if (!ledgerKeyXdr.ok) return ledgerKeyXdr;
  const ledgerEntryXdr = readXdrField(record, ["ledgerEntryXdr", "xdr"], path);
  if (!ledgerEntryXdr.ok) return ledgerEntryXdr;

  let encodedBytes: string | undefined;
  if (record.encodedBytes !== undefined && record.encodedBytes !== null) {
    const parsed = parseExactUint(record.encodedBytes, `${path}.encodedBytes`);
    if (!parsed.ok) return fail("invalid_encoded_length", `${path}.encodedBytes`);
    encodedBytes = parsed.value;
  }

  return ok({
    ledgerKeyXdr: ledgerKeyXdr.value,
    ledgerEntryXdr: ledgerEntryXdr.value,
    encodedBytes
  });
}

function parsePage(value: unknown, path: string, expectedIndex: number): BoundResult<RawExportPage> {
  const record = asRecord(value);
  if (!record) return fail("invalid_format", path);

  let index = expectedIndex;
  if (record.index !== undefined) {
    const parsed = parseExactUint(record.index, `${path}.index`, 4);
    if (!parsed.ok) return fail("invalid_format", `${path}.index`);
    const asNumber = Number(parsed.value);
    if (!Number.isInteger(asNumber) || asNumber < 0 || asNumber >= MAX_PAGES_PER_SNAPSHOT) {
      return fail("too_many_items", `${path}.index`);
    }
    index = asNumber;
  }

  const missing = record.missing === true;
  if (missing) {
    if (Array.isArray(record.entries) && record.entries.length > 0) {
      return fail("invalid_format", `${path}.entries`);
    }
    return ok({ index, missing: true, entries: [] });
  }

  if (!Array.isArray(record.entries)) return fail("invalid_format", `${path}.entries`);
  if (record.entries.length > MAX_ENTRIES_PER_PAGE) {
    return fail("too_many_items", `${path}.entries`);
  }

  const entries: RawExportEntry[] = [];
  for (let i = 0; i < record.entries.length; i += 1) {
    const parsed = parseEntry(record.entries[i], `${path}.entries[${i}]`);
    if (!parsed.ok) return parsed;
    entries.push(parsed.value);
  }

  return ok({ index, missing: false, entries });
}

function parseSnapshot(value: unknown, path: string): BoundResult<RawExportSnapshot> {
  const record = asRecord(value);
  if (!record) return fail("invalid_format", path);

  const ledgerSeq = parseExactUint(record.ledgerSeq ?? record.ledger, `${path}.ledgerSeq`, 10);
  if (!ledgerSeq.ok) {
    return fail(ledgerSeq.code === "invalid_format" ? "invalid_ledger" : ledgerSeq.code, `${path}.ledgerSeq`);
  }
  if (!isLedgerSeq(ledgerSeq.value)) return fail("invalid_ledger", `${path}.ledgerSeq`);

  if (!Array.isArray(record.pages)) return fail("invalid_format", `${path}.pages`);
  if (record.pages.length > MAX_PAGES_PER_SNAPSHOT) {
    return fail("too_many_items", `${path}.pages`);
  }

  const pages: RawExportPage[] = [];
  const seen = new Set<number>();
  for (let i = 0; i < record.pages.length; i += 1) {
    const parsed = parsePage(record.pages[i], `${path}.pages[${i}]`, i);
    if (!parsed.ok) return parsed;
    if (seen.has(parsed.value.index)) return fail("invalid_format", `${path}.pages[${i}].index`);
    seen.add(parsed.value.index);
    pages.push(parsed.value);
  }

  let expectedPageCount = pages.length === 0 ? 0 : Math.max(...pages.map((page) => page.index)) + 1;
  if (record.expectedPageCount !== undefined) {
    const parsed = parseExactUint(record.expectedPageCount, `${path}.expectedPageCount`, 4);
    if (!parsed.ok) return fail("invalid_format", `${path}.expectedPageCount`);
    const asNumber = Number(parsed.value);
    if (asNumber > MAX_PAGES_PER_SNAPSHOT) return fail("too_many_items", `${path}.expectedPageCount`);
    expectedPageCount = asNumber;
  }

  const missingDeclared = pages.some((page) => page.missing);
  const missingIndex = Array.from({ length: expectedPageCount }, (_, index) => index).some(
    (index) => !seen.has(index)
  );
  let complete = !(missingDeclared || missingIndex);
  if (record.complete === false) complete = false;
  if (record.complete === true && (missingDeclared || missingIndex)) {
    return fail("invalid_format", `${path}.complete`);
  }

  return ok({
    ledgerSeq: ledgerSeq.value,
    complete,
    expectedPageCount,
    pages
  });
}

function parseRent(value: unknown): BoundResult<RentRate | null> {
  if (value === undefined || value === null) return ok(null);
  const record = asRecord(value);
  if (!record) return fail("invalid_format", "rent");
  const rate = parseExactUint(record.stroopsPerEncodedByte, "rent.stroopsPerEncodedByte");
  if (!rate.ok) return fail("invalid_format", "rent.stroopsPerEncodedByte");
  return ok({ stroopsPerEncodedByte: rate.value });
}

/**
 * Parses a bounded JSON export into a typed document. JSON.parse runs only
 * after the schema has already refused oversized or secret-bearing text.
 */
export function parseExportDocument(text: string): BoundResult<ParsedExportDocument> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return fail("invalid_json", "input");
  }

  const record = asRecord(parsed);
  if (!record) return fail("invalid_format", "input");

  let format = FORMAT_V1;
  if (record.format !== undefined) {
    if (typeof record.format !== "string") return fail("invalid_format", "format");
    if (record.format !== FORMAT_V1) return fail("unsupported_variant", "format");
    format = record.format;
  }

  let networkPassphrase: string | null = null;
  if (record.networkPassphrase !== undefined && record.networkPassphrase !== null) {
    if (typeof record.networkPassphrase !== "string") return fail("invalid_network", "networkPassphrase");
    const passphrase = record.networkPassphrase.trim();
    if (!passphrase) return fail("invalid_network", "networkPassphrase");
    if (passphrase.length > 256) return fail("invalid_network", "networkPassphrase");
    networkPassphrase = passphrase;
  }

  let contractId: string | null = null;
  if (record.contractId !== undefined && record.contractId !== null) {
    if (typeof record.contractId !== "string") return fail("ledger_identity_mismatch", "contractId");
    const id = record.contractId.trim();
    if (id.startsWith("S") || id.startsWith("s")) return fail("secret_rejected", "contractId");
    if (!StrKey.isValidContract(id)) return fail("ledger_identity_mismatch", "contractId");
    contractId = id;
  }

  const rent = parseRent(record.rent);
  if (!rent.ok) return rent;

  if (!Array.isArray(record.snapshots)) return fail("invalid_format", "snapshots");
  if (record.snapshots.length === 0) return fail("invalid_format", "snapshots");
  if (record.snapshots.length > MAX_SNAPSHOTS) return fail("too_many_items", "snapshots");

  const snapshots: RawExportSnapshot[] = [];
  let totalEntries = 0;
  for (let i = 0; i < record.snapshots.length; i += 1) {
    const parsedSnapshot = parseSnapshot(record.snapshots[i], `snapshots[${i}]`);
    if (!parsedSnapshot.ok) return parsedSnapshot;
    if (i > 0 && compareUint(parsedSnapshot.value.ledgerSeq, snapshots[i - 1].ledgerSeq) <= 0) {
      return fail("invalid_ledger", `snapshots[${i}].ledgerSeq`);
    }
    for (const page of parsedSnapshot.value.pages) totalEntries += page.entries.length;
    if (totalEntries > MAX_TOTAL_ENTRIES) return fail("too_many_items", `snapshots[${i}]`);
    snapshots.push(parsedSnapshot.value);
  }

  return ok({
    format,
    networkPassphrase,
    contractId,
    rent: rent.value,
    snapshots
  });
}
