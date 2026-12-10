export type SponsorshipAuditErrorCode =
  | "empty_input"
  | "invalid_input"
  | "malformed_data"
  | "unsupported_variant"
  | "too_large";

export type SponsorshipChangeKind =
  | "created"
  | "removed"
  | "reassigned"
  | "unchanged";

export type SponsorshipChangeFilter =
  | "changed"
  | "created"
  | "removed"
  | "reassigned"
  | "all";

export type LedgerEntryKind =
  | "account"
  | "trustline"
  | "offer"
  | "data"
  | "claimableBalance"
  | "liquidityPool"
  | "signer";

export interface RawSponsorshipAuditInput {
  beforeSnapshot: string;
  afterSnapshot: string;
  baseReserveXlm: string;
}

export interface ValidatedSponsorshipAuditInput {
  beforeSnapshotRaw: string;
  afterSnapshotRaw: string;
  baseReserveXlm: string;
  baseReserveStroops: string;
}

export interface CanonicalSponsorshipRecord {
  canonicalKey: string;
  entryKind: LedgerEntryKind;
  ownerAccount: string;
  sponsorAccount: string | null;
  reserveUnits: number;
  detailLabel: string;
}

export interface AccountCounterSummary {
  accountId: string;
  reportedNumSponsored: number | null;
  reportedNumSponsoring: number | null;
}

export interface DecodedSnapshotBundle {
  ledgerSeq: string | null;
  records: Map<string, CanonicalSponsorshipRecord>;
  accountCounters: Map<string, AccountCounterSummary>;
  evidenceGaps: EvidenceGap[];
}

export interface SponsorshipChangeRow {
  canonicalKey: string;
  entryKind: LedgerEntryKind;
  ownerAccount: string;
  changeKind: SponsorshipChangeKind;
  beforeSponsor: string | null;
  afterSponsor: string | null;
  beforeUnits: number;
  afterUnits: number;
  detailLabel: string;
  entryRemoved: boolean;
}

export interface AccountReserveImpact {
  accountId: string;
  beforeUnits: number;
  afterUnits: number;
  deltaUnits: number;
  beforeStroops: string;
  afterStroops: string;
  deltaStroops: string;
  createdCount: number;
  removedCount: number;
  reassignedInCount: number;
  reassignedOutCount: number;
}

export interface EvidenceGap {
  code:
    | "missing_snapshot_entry"
    | "counter_mismatch"
    | "ledger_sequence_missing"
    | "ledger_entry_data_only";
  subject: string;
  detail: string;
}

export interface SponsorshipTransferAuditResult {
  beforeLedgerSeq: string | null;
  afterLedgerSeq: string | null;
  baseReserveXlm: string;
  baseReserveStroops: string;
  changes: SponsorshipChangeRow[];
  accountImpacts: AccountReserveImpact[];
  evidenceGaps: EvidenceGap[];
  totals: {
    totalRecordsCompared: number;
    createdCount: number;
    removedCount: number;
    reassignedCount: number;
    unchangedCount: number;
  };
}
