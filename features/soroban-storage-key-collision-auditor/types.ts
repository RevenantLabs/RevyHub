export type CollisionAuditErrorCode =
  | "empty_input"
  | "invalid_input"
  | "malformed_data"
  | "unsupported_variant"
  | "too_large";

export type StorageDurability = "persistent" | "temporary" | "instance" | "code";

export type CollisionFilter = "collisions" | "all" | "unique";

export interface RawCollisionAuditInput {
  batchText: string;
}

export interface ValidatedCollisionAuditInput {
  batchText: string;
}

export interface CanonicalStorageKeyRecord {
  rowId: string;
  rowIndex: number;
  canonicalXdrBase64: string;
  contractId: string;
  durability: StorageDurability;
  keyTypeLabel: string;
  keyDisplay: string;
  sourceFormat: "ledger_key_xdr" | "typed_descriptor";
}

export interface InvalidStorageKeyRow {
  rowId: string;
  rowIndex: number;
  rawPreview: string;
  errorCode: CollisionAuditErrorCode;
  reason: string;
}

export interface CollisionGroup {
  canonicalXdrBase64: string;
  contractId: string;
  durability: StorageDurability;
  keyTypeLabel: string;
  keyDisplay: string;
  occurrenceCount: number;
  isCollision: boolean;
  sourceRows: Array<{
    rowId: string;
    rowIndex: number;
    sourceFormat: "ledger_key_xdr" | "typed_descriptor";
  }>;
}

export interface StorageKeyCollisionResult {
  totalSubmitted: number;
  validCount: number;
  invalidCount: number;
  collisionGroupCount: number;
  uniqueGroupCount: number;
  groups: CollisionGroup[];
  invalidRows: InvalidStorageKeyRow[];
}
