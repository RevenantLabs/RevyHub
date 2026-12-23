import type { ChangeKind, StorageTrendsErrorCode } from "@/features/storage-trends/types";

export const copy = {
  formLabel: "Encoded ledger export",
  formHint:
    "Paste a storage-trends.v1 JSON document of ordered snapshots, or load a local file. Processing is bounded to 524,288 characters before parsing. A secret key is refused and never shown.",
  fileLabel: "Or load a local JSON file",
  fileHint: "The file is read in this browser only. Maximum 524,288 bytes.",
  submit: "Analyse storage trends",
  working: "Reading locally…",
  reset: "Reset",
  loadSample: "Load sample",

  emptyTitle: "No export analysed yet",
  emptyDescription:
    "Load the annotated sample or paste ordered snapshots of encoded ledger entries. The tool reports per-snapshot encoded bytes, resized keys and growth contributors without contacting a network.",

  sampleTitle: "Annotated sample",
  sampleDescription:
    "Two complete snapshots of one contract. Ledger 1000 holds counter and config. Ledger 1100 resizes counter and newly observes hits. Encoded bytes are listed separately from the optional rent estimate of 3 stroops per byte.",
  sampleExpectedTitle: "Expected output for the sample",
  sampleLoadHint: "Choose Load sample to paste the annotated JSON into the field, then analyse it. You can replace that text with your own export.",

  loadingTitle: "Processing locally",
  loadingDescription: "Validating ledger identity and encoded lengths in this browser. Nothing is sent anywhere.",

  summaryTab: "Summary",
  detailTab: "Details",
  viewsLabel: "Result views",

  overviewTitle: "Overview",
  disclaimer:
    "Encoded byte totals measure LedgerEntry XDR length. A rent figure, when shown, is the user-supplied rate times those bytes — it is not a network quote and is never added into the byte totals.",
  labelNetwork: "Network passphrase",
  labelContract: "Contract",
  labelSnapshots: "Snapshots",
  unspecifiedNetwork: "Unspecified",
  allContracts: "Every contract in the export",

  totalsTitle: "Per-snapshot encoded bytes",
  totalsDescription:
    "Each total is the sum of measured LedgerEntry lengths in that snapshot. A partial snapshot reports observed bytes only.",
  columnLedger: "Ledger",
  columnComplete: "Evidence",
  columnEntries: "Entries",
  columnBytes: "Encoded bytes",
  columnRent: "Rent estimate",
  completeLabel: "Complete",
  partialLabel: "Partial",
  missingPages: "Missing pages: {pages}",
  rentAbsent: "Not requested",

  contributorsTitle: "Largest growth contributors",
  contributorsEmpty: "No key grew between consecutive snapshots.",
  findingsTitle: "Key changes",
  findingsEmpty: "No comparable keys were found across snapshots.",
  columnKey: "Key",
  columnKind: "Change",
  columnBefore: "Before",
  columnAfter: "After",
  columnDelta: "Delta",
  columnSource: "Source",

  entriesTitle: "Grouped entries",
  entriesDescription:
    "Rows are grouped by contract, durability and canonical key after ledger identity and encoded lengths were checked.",
  exclusionsTitle: "Exclusions",
  exclusionsEmpty: "No rows were excluded.",
  columnPath: "Path",
  columnReason: "Reason",

  emptyResultTitle: "The export contains no contract storage",
  emptyResultDescription:
    "The document is valid, but every snapshot is empty or every row was excluded. This is an empty result, not invalid input.",

  incompleteTitle: "Evidence is incomplete",
  incompleteDescription:
    "At least one snapshot is partial or is missing a page. A key that is absent there is labelled unknown, not removed.",

  invalidTitle: "The export could not be analysed",

  limitsTitle: "Known limits",
  limits: [
    "Only contract-data ledger entries contribute to storage totals. TTL and classic entries are listed as exclusions.",
    "Encoded bytes are the decoded LedgerEntry XDR length, never a floating-point size.",
    "A missing page is incomplete evidence. Removals are reported only when the later snapshot is complete.",
    "Rent is optional and uses the supplied integer stroops-per-byte rate. It is never mixed into byte totals.",
    "Input is bounded before parsing: 524,288 characters, 32 snapshots, 64 pages per snapshot and 2,048 entries in total."
  ]
} as const;

export const kindLabels: Record<ChangeKind, string> = {
  resized: "Resized",
  newly_observed: "Newly observed",
  removed: "Removed",
  unchanged: "Unchanged",
  unknown_absence: "Unknown absence",
  unknown_appearance: "Unknown appearance"
};

export const exclusionLabels = {
  ttl: "TTL entry — not contract storage",
  non_contract_data: "Not a contract-data ledger entry",
  other_contract: "Belongs to a different contract than contractId"
} as const;

export const errorCopy: Record<StorageTrendsErrorCode, { title: string; description: string }> = {
  empty_input: {
    title: "Paste an export first",
    description: "Load the sample or paste a storage-trends.v1 JSON document, then analyse again."
  },
  secret_rejected: {
    title: "A secret key was refused",
    description:
      "This tool never accepts or displays a secret seed. Remove any value that starts with S and paste only public ledger exports."
  },
  input_too_large: {
    title: "That input is larger than the bound",
    description:
      "Exports are limited to 524,288 characters or bytes before parsing. Split the snapshots or remove unused fields, then try again."
  },
  invalid_json: {
    title: "That text is not JSON",
    description: "The export must be a single JSON object. Fix the syntax at the named field, then analyse again."
  },
  invalid_format: {
    title: "That document is not a storage-trends export",
    description:
      "Use format storage-trends.v1 with an ordered snapshots array. Each snapshot needs ledgerSeq and pages. Check the named path."
  },
  invalid_network: {
    title: "The network passphrase is not usable",
    description: "networkPassphrase must be a non-empty string of at most 256 characters, or omitted entirely."
  },
  invalid_ledger: {
    title: "A ledger identity is invalid",
    description:
      "ledgerSeq values must be exact unsigned integers in increasing order, and lastModifiedLedgerSeq cannot sit after its snapshot. Check the named path."
  },
  ledger_identity_mismatch: {
    title: "A ledger entry does not match its key",
    description:
      "The contract, durability and canonical key on the LedgerKey and LedgerEntry must agree, and contractId must be a valid C address. Check the named path."
  },
  invalid_encoded_length: {
    title: "An encoded length does not match the entry",
    description:
      "encodedBytes must equal the decoded LedgerEntry XDR length as an exact integer. Measure the bytes again; do not estimate rent here."
  },
  invalid_entry: {
    title: "A ledger entry could not be decoded",
    description:
      "Each row needs base64 LedgerKey and LedgerEntry XDR. Re-export the row named in the path; wrapped or truncated XDR is refused."
  },
  too_many_items: {
    title: "The export exceeds a processing bound",
    description:
      "At most 32 snapshots, 64 pages per snapshot, 256 entries per page and 2,048 entries in total are accepted. Split the export."
  },
  unsupported_variant: {
    title: "That variant is not supported",
    description:
      "Only format storage-trends.v1 and persistent or temporary contract-data durability are read. Newer shapes are refused rather than guessed at."
  },
  read_failed: {
    title: "The file could not be read",
    description: "Your browser could not read the selected file. Select it again, or paste the JSON instead."
  }
};
