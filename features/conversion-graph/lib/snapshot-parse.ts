import { err, ok, type Result } from "@/core/result/result";
import { jsonContainsSecret } from "@/features/conversion-graph/lib/secret-scan";
import { MAX_VENUES } from "@/features/conversion-graph/lib/limits";
import type {
  ConversionGraphErrorCode,
  ParsedSnapshot,
  Provenance,
  ValidationDetail
} from "@/features/conversion-graph/types";

const NETWORKS = new Set(["testnet", "mainnet", "public"]);
const LEDGER = /^(0|[1-9][0-9]*)$/;

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function optionalString(value: unknown): string | null {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value === "number" && Number.isInteger(value) && value >= 0) return String(value);
  if (typeof value === "string") return value.trim() || null;
  return null;
}

function invalid(
  field: string,
  extra?: Omit<ValidationDetail, "field">
): Result<never, ConversionGraphErrorCode, ValidationDetail> {
  return err("invalid_snapshot", { field, ...extra });
}

/** Parse the root snapshot object after JSON decoding. */
export function parseSnapshotObject(
  value: unknown
): Result<ParsedSnapshot, ConversionGraphErrorCode, ValidationDetail> {
  if (jsonContainsSecret(value)) {
    return err("secret_key");
  }

  const record = asRecord(value);
  if (!record) return invalid("snapshot");

  const networkRaw = optionalString(record.network);
  if (record.network !== undefined && record.network !== null && record.network !== "") {
    if (!networkRaw || !NETWORKS.has(networkRaw)) {
      return err("invalid_network", { field: "network" });
    }
  }

  const snapshotId = optionalString(record.snapshotId);
  const capturedAt = optionalString(record.capturedAt);
  const ledger = optionalString(record.ledger);
  if (record.ledger !== undefined && record.ledger !== null && record.ledger !== "") {
    if (!ledger || !LEDGER.test(ledger)) return invalid("ledger");
  }

  if (record.orderBooks !== undefined && !Array.isArray(record.orderBooks)) {
    return invalid("orderBooks");
  }
  if (record.pools !== undefined && !Array.isArray(record.pools)) {
    return invalid("pools");
  }

  const orderBooks = Array.isArray(record.orderBooks) ? record.orderBooks : [];
  const pools = Array.isArray(record.pools) ? record.pools : [];

  if (orderBooks.length + pools.length > MAX_VENUES) {
    return err("input_too_large", { field: "orderBooks" });
  }

  return ok({
    network: networkRaw === "public" ? "mainnet" : networkRaw,
    snapshotId,
    capturedAt,
    ledger,
    orderBooks,
    pools
  });
}

export function rootProvenance(snapshot: ParsedSnapshot): Provenance {
  return {
    snapshotId: snapshot.snapshotId,
    capturedAt: snapshot.capturedAt,
    ledger: snapshot.ledger,
    network: snapshot.network
  };
}

export function venueProvenance(
  row: Record<string, unknown>,
  root: Provenance
): Provenance {
  const snapshotId = optionalString(row.snapshotId) ?? root.snapshotId;
  const capturedAt = optionalString(row.capturedAt) ?? root.capturedAt;
  const ledger = optionalString(row.ledger) ?? root.ledger;
  return {
    snapshotId,
    capturedAt,
    ledger,
    network: root.network
  };
}

export function asVenueRecord(value: unknown): Record<string, unknown> | null {
  return asRecord(value);
}

export function venueIdOf(row: Record<string, unknown>): string | null {
  return optionalString(row.id);
}

export function bookIsEmpty(row: Record<string, unknown>): boolean {
  if (!Array.isArray(row.bids) || !Array.isArray(row.asks)) return false;
  return row.bids.length === 0 && row.asks.length === 0;
}

export function ledgerLooksValid(value: unknown): boolean {
  if (value === undefined || value === null || value === "") return true;
  const text = optionalString(value);
  return Boolean(text && LEDGER.test(text));
}
