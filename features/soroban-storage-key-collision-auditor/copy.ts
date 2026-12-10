import type {
  CollisionAuditErrorCode,
  CollisionFilter,
} from "@/features/soroban-storage-key-collision-auditor/types";

export const copy = {
  batchLabel: "Storage key batch (JSON array or LedgerKey XDR lines, max 100)",
  batchHint:
    "Accepts base64 LedgerKey XDR lines or JSON descriptors { id, contractId, durability, keyType, key }.",
  submit: "Audit storage key collisions",
  loadNormalExample: "Load duplicate + namespace separation example",
  loadBoundaryExample: "Load symbol-vs-string + invalid row example",
  emptyTitle: "No storage keys audited yet",
  emptyDescription:
    "Paste up to 100 Soroban LedgerKey XDR values or typed storage descriptors to detect true key collisions across contracts and durabilities.",
  resultTitle: "Storage key collision audit summary",
  groupsTitle: "Canonical key groups",
  invalidTitle: "Invalid rows preserved with diagnostics",
  filterLabel: "Filter canonical groups",
  noMatchingGroups: "No canonical key groups match the selected filter.",
  copySummaryLabel: "Copy collision report JSON",
} as const;

export const filterLabels: Record<CollisionFilter, string> = {
  collisions: "Collisions only (2+ rows)",
  all: "All canonical keys",
  unique: "Unique keys only",
};

export const errorCopy: Record<
  CollisionAuditErrorCode,
  { title: string; description: string }
> = {
  empty_input: {
    title: "Enter storage key entries first",
    description:
      "Provide LedgerKey XDR lines or a JSON array of typed storage key descriptors before running the audit.",
  },
  invalid_input: {
    title: "Input rejected",
    description:
      "Check input structure and make sure no Stellar secret seeds (S...) are pasted.",
  },
  malformed_data: {
    title: "Could not parse storage key batch",
    description:
      "Confirm the batch is valid JSON or newline-separated base64 LedgerKey XDR values.",
  },
  unsupported_variant: {
    title: "Unsupported LedgerKey or ScVal type",
    description:
      "Only Soroban contractData and contractCode LedgerKey entries are supported.",
  },
  too_large: {
    title: "Batch exceeds 100-entry limit",
    description:
      "Reduce the batch to 100 entries or fewer and keep total text within 131,072 characters.",
  },
};
