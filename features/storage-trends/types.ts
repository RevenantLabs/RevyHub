/** Durability of a Soroban contract-data ledger entry. */
export type Durability = "persistent" | "temporary";

/**
 * Failures that stop a report from being produced.
 *
 * Incomplete evidence (a missing page, a partial snapshot) is not an error:
 * the report still succeeds and labels absences as unknown rather than removals.
 */
export type StorageTrendsErrorCode =
  | "empty_input"
  | "secret_rejected"
  | "input_too_large"
  | "invalid_json"
  | "invalid_format"
  | "invalid_network"
  | "invalid_ledger"
  | "ledger_identity_mismatch"
  | "invalid_encoded_length"
  | "invalid_entry"
  | "too_many_items"
  | "unsupported_variant"
  | "read_failed";

export interface StorageTrendsErrorDetail {
  /** JSON path or field the user should inspect, e.g. `snapshots[1].pages[0].entries[2].encodedBytes`. */
  path: string;
}

export interface StorageTrendsInput {
  /** Bounded, non-secret pasted or loaded text. Never persisted. */
  text: string;
}

/** Optional user-supplied rent rate. Encoded bytes stay independent of this value. */
export interface RentRate {
  /** Exact integer stroops charged per encoded byte. */
  stroopsPerEncodedByte: string;
}

export interface RawExportEntry {
  ledgerKeyXdr: string;
  ledgerEntryXdr: string;
  /** Declared encoded length of `ledgerEntryXdr`, as an exact decimal string. */
  encodedBytes?: string;
}

export interface RawExportPage {
  index: number;
  missing: boolean;
  entries: RawExportEntry[];
}

export interface RawExportSnapshot {
  ledgerSeq: string;
  complete: boolean;
  expectedPageCount: number;
  pages: RawExportPage[];
}

export interface ParsedExportDocument {
  format: string;
  networkPassphrase: string | null;
  contractId: string | null;
  rent: RentRate | null;
  snapshots: RawExportSnapshot[];
}

export interface MeasuredEntry {
  contractId: string;
  durability: Durability;
  /** Canonical base64 of the re-encoded ScVal key. */
  canonicalKey: string;
  /** Short inert label derived from the ScVal, never raw HTML. */
  keyLabel: string;
  encodedBytes: string;
  lastModifiedLedgerSeq: string;
  ledgerKeyXdr: string;
  sourcePath: string;
}

export interface ExcludedEntry {
  reason: "ttl" | "non_contract_data" | "other_contract";
  sourcePath: string;
  kind: string;
}

export interface SnapshotMeasurement {
  ledgerSeq: string;
  complete: boolean;
  expectedPageCount: number;
  presentPageCount: number;
  missingPageIndexes: number[];
  observedEncodedBytes: string;
  entryCount: number;
  /** Present only when the user supplied a rent rate. */
  rentEstimateStroops: string | null;
  groups: GroupedEntries[];
}

export interface GroupedEntries {
  contractId: string;
  durability: Durability;
  encodedBytes: string;
  entries: MeasuredEntry[];
}

export type ChangeKind =
  | "resized"
  | "newly_observed"
  | "removed"
  | "unchanged"
  | "unknown_absence"
  | "unknown_appearance";

export interface GrowthFinding {
  contractId: string;
  durability: Durability;
  canonicalKey: string;
  keyLabel: string;
  kind: ChangeKind;
  beforeLedgerSeq: string;
  afterLedgerSeq: string;
  beforeBytes: string | null;
  afterBytes: string | null;
  /** Signed exact integer string, or null when evidence is incomplete. */
  deltaBytes: string | null;
  beforePath: string | null;
  afterPath: string | null;
}

export interface SnapshotTotals {
  ledgerSeq: string;
  complete: boolean;
  observedEncodedBytes: string;
  entryCount: number;
  rentEstimateStroops: string | null;
  missingPageIndexes: number[];
}

export interface StorageTrendsReport {
  networkPassphrase: string | null;
  contractId: string | null;
  rent: RentRate | null;
  snapshots: SnapshotMeasurement[];
  totals: SnapshotTotals[];
  findings: GrowthFinding[];
  contributors: GrowthFinding[];
  exclusions: ExcludedEntry[];
  evidenceComplete: boolean;
  emptyResult: boolean;
}

export const FORMAT_V1 = "storage-trends.v1";

export const TESTNET_PASSPHRASE = "Test SDF Network ; September 2015";
export const MAINNET_PASSPHRASE = "Public Global Stellar Network ; September 2015";
