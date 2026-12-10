import type {
  SponsorshipAuditErrorCode,
  SponsorshipChangeFilter,
  SponsorshipChangeKind,
} from "@/features/sponsorship-transfer-impact-auditor/types";

export const copy = {
  beforeLabel: "Before snapshot (JSON or base64 XDR lines)",
  beforeHint:
    "Paste a JSON bundle { \"ledgerSeq\": \"100\", \"entries\": [...] } or newline-separated LedgerEntry XDR strings.",
  afterLabel: "After snapshot (JSON or base64 XDR lines)",
  afterHint:
    "Paste the second snapshot to compare sponsorship changes against.",
  baseReserveLabel: "Base reserve (XLM per unit)",
  baseReserveHint:
    "Supplied explicitly with up to 7 decimal places (for example 0.5 XLM).",
  submit: "Audit sponsorship impact",
  loadNormalExample: "Load normal example",
  loadBoundaryExample: "Load boundary gap example",
  emptyTitle: "No sponsorship snapshots compared yet",
  emptyDescription:
    "Paste before and after LedgerEntry XDR snapshots plus a base reserve to compute sponsorship changes and per-account reserve burden.",
  resultTitle: "Sponsorship impact audit",
  changesTitle: "Sponsorship entry changes",
  totalsTitle: "Account reserve burden deltas",
  gapsTitle: "Incomplete evidence and counter gaps",
  filterLabel: "Show changes",
  noMatchingChanges: "No entries match the selected sponsorship filter.",
  summaryCopyLabel: "Copy audit summary JSON",
} as const;

export const filterLabels: Record<SponsorshipChangeFilter, string> = {
  changed: "Changed only",
  created: "Created",
  removed: "Removed",
  reassigned: "Reassigned",
  all: "All entries",
};

export const changeKindLabels: Record<SponsorshipChangeKind, string> = {
  created: "Created",
  removed: "Removed",
  reassigned: "Reassigned",
  unchanged: "Unchanged",
};

export const errorCopy: Record<
  SponsorshipAuditErrorCode,
  { title: string; description: string }
> = {
  empty_input: {
    title: "Enter both snapshots and a base reserve",
    description:
      "Provide before/after ledger snapshot XDR entries and a positive XLM base reserve value before running the audit.",
  },
  invalid_input: {
    title: "Input rejected",
    description:
      "Check that the base reserve is a positive decimal (max 7 decimals) and ensure no Stellar secret seeds (S...) are pasted.",
  },
  malformed_data: {
    title: "Snapshot XDR or JSON could not be decoded",
    description:
      "Confirm every entry is valid base64 LedgerEntry or LedgerEntryData XDR (or valid JSON with an entries array).",
  },
  unsupported_variant: {
    title: "Unsupported ledger entry variant",
    description:
      "Only Stellar sponsorship-bearing ledger entry variants (account, signer, trustline, offer, data, claimableBalance, liquidityPool) are supported.",
  },
  too_large: {
    title: "Snapshot exceeds offline size limit",
    description:
      "Keep each snapshot within 131,072 characters and 200 entries so local decoding stays bounded.",
  },
};
