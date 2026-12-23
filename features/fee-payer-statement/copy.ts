import { MAX_FILE_BYTES, MAX_INPUT_LENGTH, MAX_RECORDS } from "@/features/fee-payer-statement/schema";
import type {
  FeePayerStatementErrorCode,
  IncompleteReason,
  RecordIssueCode
} from "@/features/fee-payer-statement/types";

export const copy = {
  formLabel: "Transaction records",
  formHint: `Paste a JSON array of Horizon transaction records, a Horizon collection, or one record. Charged fees are integer stroops. Up to ${MAX_RECORDS.toLocaleString("en-US")} records and ${MAX_INPUT_LENGTH.toLocaleString("en-US")} characters. Never paste a secret key that starts with S.`,
  formPlaceholder: '[{ "hash": "…", "fee_charged": "200", "created_at": "2026-04-01T10:00:00Z", "successful": true, "source_account": "G…" }]',
  fileLabel: "Or choose a JSON file",
  fileHint: `Read in your browser only, never uploaded. Up to ${Math.floor(MAX_FILE_BYTES / 1_000_000)} MB.`,
  submit: "Build statement",
  loadSample: "Load sample",
  reset: "Reset",
  loadingTitle: "Reading the records",
  loadingDescription: "Resolving fee payers and totalling charged stroops locally.",

  emptyTitle: "No fee statement yet",
  emptyDescription:
    "Paste Horizon transaction records or load the annotated sample. The tool identifies who actually paid each fee and totals the charged stroops by payer and UTC day. Nothing is uploaded, signed or submitted.",

  sampleTitle: "Annotated sample",
  sampleDescription:
    "The sample mixes a classic payment, a fee bump whose inner source is not the sponsor, a failed included transaction, a duplicate hash, and the inner view of the same fee bump. Inner and outer fees are never added together.",
  sampleExpectedTitle: "Expected output for the sample",
  sampleExpectedBody:
    "Classic payer on 2026-04-01: 200 stroops successful and 150 stroops failed. Sponsor on 2026-04-01: 400 stroops successful. Classic payer on 2026-04-02: 100 stroops successful. Duplicate and inner rows are excluded. Totals: 700 successful stroops and 150 failed stroops.",
  sampleNoteClassic: "Row 1 is a classic payment. The source account paid 200 stroops.",
  sampleNoteBump:
    "Row 2 is the outer fee bump. The sponsor in fee_account paid 400 stroops; the inner source did not.",
  sampleNoteFailed:
    "Row 3 failed after inclusion. Its 150 stroops still count, on the failed line.",
  sampleNoteNextDay: "Row 4 settled after midnight UTC, so it belongs to the next day.",
  sampleNoteDuplicate: "Row 5 repeats row 1 and is excluded rather than counted twice.",
  sampleNoteInner:
    "Row 6 is the inner view of row 2. Its outer hash matches, so it is excluded and the inner 100-stroop bid is ignored.",

  resultTitle: "Fee payer statement",
  emptyResultTitle: "No charged fees to report",
  emptyResultDescription:
    "The input parsed, but it contained no transaction records. Paste Horizon records or load the sample.",
  incompleteTitle: "Some records are incomplete evidence",
  incompleteDescription:
    "A missing fee_charged, timestamp, success flag, payer or outer hash is not treated as zero. Those rows are listed below and left out of the totals until the evidence is complete.",

  summaryTitle: "Summary",
  summaryKind: "Statement",
  summaryKindComplete: "Complete",
  summaryKindIncomplete: "Incomplete evidence",
  summaryKindEmpty: "Empty result",
  summaryCharged: "Unique charged transactions",
  summarySuccessful: "Successful charged stroops",
  summaryFailed: "Failed included stroops",
  summaryNotTotalled: "Not totalled — incomplete evidence",
  summaryIncomplete: "Incomplete records",
  summaryExclusions: "Excluded duplicate or paired rows",
  summarySource: "Source",
  sourcePasted: "Pasted text",
  sourceFile: (name: string) => `File: ${name}`,
  summaryRegion: "Statement summary",
  detailRegion: "Statement detail",

  dailyTitle: "Charged fees by payer and UTC day",
  dailyCaption: "Successful and failed included fees are totalled separately for each payer and UTC day.",
  dailyTableLabel: "Daily fee totals, scroll horizontally if needed",
  columnDay: "UTC day",
  columnPayer: "Fee payer",
  columnSuccessful: "Successful stroops",
  columnFailed: "Failed stroops",
  columnCount: "Transactions",
  columnSource: "Source rows",
  dailyDetailTitle: "Charges in this group",
  linkToSource: (row: number) => `View source row ${row}`,
  failedLabel: "failed included",
  successfulLabel: "successful",

  resolutionTitle: "Resolved payers and exclusions",
  resolutionCaption: "Each unique outer transaction, the account that paid, and rows that were excluded.",
  resolutionTableLabel: "Resolved fee payers, scroll horizontally if needed",
  columnRow: "Row",
  columnKind: "Kind",
  columnHash: "Record hash",
  columnOuter: "Outer identity",
  columnInnerSource: "Inner source",
  columnFee: "Fee charged",
  columnStatus: "Inclusion",
  exclusionsTitle: "Excluded rows",
  exclusionsEmpty: "No duplicate or paired rows were excluded.",
  sourceRowsTitle: "Normalized source rows",
  sourceRowsCaption: "The records as they were read, before grouping. Use these anchors from the daily view.",

  kindClassic: "Classic",
  kindFeeBumpOuter: "Fee bump outer",
  kindFeeBumpInner: "Fee bump inner",
  unknownValue: "—",
  stroopsValue: (grouped: string) => `${grouped} stroops`,
  fieldReference: (field: string) => `Field ${field}`,
  rowFieldReference: (row: number, field: string) => `Row ${row}, field ${field}`,
  exclusionDuplicate: (row: number, keptRow: number) =>
    `Row ${row} repeats the same outer identity as row ${keptRow} and was not counted again.`,
  exclusionInnerOuter: (row: number, keptRow: number) =>
    `Row ${row} is the other view of the fee bump kept from row ${keptRow}. Inner and outer fees were not added together.`,

  issuesTitle: "What to fix",
  issuesCaption: "Each invalid record with the row and field that failed.",

  limitsTitle: "What this does not do",
  limitsDescription:
    "This statement uses pasted public records only. It does not fetch Horizon, estimate future fees, or treat a maximum fee bid as a charge. Confirm missing records against the ledger before reimbursing a sponsor."
} as const;

export const recordIssueCopy: Record<RecordIssueCode, string> = {
  not_object: "This entry is not a transaction object. Replace it with a Horizon record.",
  missing_hash: "Add the 64-character transaction hash in hash or id.",
  invalid_hash: "The hash must be 64 hexadecimal characters. Re-copy it from Horizon.",
  secret_key_field:
    "This field started with S and was discarded. Replace it with the matching public address and treat that key as compromised.",
  invalid_source_account:
    "source_account is not a valid G… or M… address. Re-copy the account that authorized the transaction.",
  invalid_fee_account:
    "fee_account is not a valid G… or M… address. Re-copy the account Horizon says paid the fee.",
  invalid_fee_charged:
    "fee_charged must be a whole number of stroops, as a string or a safe integer. Do not use decimals, signs or exponents.",
  invalid_created_at:
    "created_at must be an ISO-8601 timestamp such as 2026-04-01T10:00:00Z so the UTC day can be derived.",
  invalid_successful: "successful must be true or false when it is present.",
  invalid_inner_hash: "inner_transaction.hash must be a 64-character hexadecimal hash.",
  invalid_outer_hash: "fee_bump_transaction.hash must be a 64-character hexadecimal hash."
};

export const incompleteCopy: Record<IncompleteReason, string> = {
  missing_fee_charged:
    "fee_charged is absent, so the actual charge is unknown. Add the Horizon fee_charged value; do not substitute max_fee.",
  missing_created_at:
    "created_at is absent, so the UTC day cannot be assigned. Add the ledger close timestamp from the record.",
  missing_successful:
    "successful is absent, so a failed inclusion cannot be shown separately. Add the boolean from Horizon.",
  missing_payer:
    "The fee payer cannot be identified. For a fee bump, supply fee_account; the inner source is not the payer.",
  missing_outer_identity:
    "This looks like an inner fee-bump record without fee_bump_transaction.hash. Add the outer hash so it can be matched.",
  conflicting_fee_charged:
    "Paired rows disagree on fee_charged. Keep the Horizon value from the settled outer transaction and remove the conflict.",
  conflicting_payer:
    "Paired rows name different fee payers. Keep the outer fee_account and remove the conflicting row."
};

export const errorCopy: Record<FeePayerStatementErrorCode, { title: string; description: string }> = {
  empty_input: {
    title: "Add transaction records first",
    description: "Paste JSON records, choose a file, or load the sample, then build the statement again."
  },
  input_too_large: {
    title: "That input is over the limit",
    description: `Keep the text under ${MAX_INPUT_LENGTH.toLocaleString("en-US")} characters, the file under ${Math.floor(MAX_FILE_BYTES / 1_000_000)} MB, and the batch under ${MAX_RECORDS.toLocaleString("en-US")} records. Split the statement and run each part.`
  },
  invalid_input: {
    title: "That input is not JSON text",
    description:
      "It contains bytes no text file has, so it is most likely a binary export. Re-save the records as UTF-8 JSON and try again."
  },
  secret_key: {
    title: "A secret key was refused",
    description:
      "Input that contains a seed starting with S is rejected and never displayed. Paste public Horizon records only, and treat that key as compromised."
  },
  invalid_json: {
    title: "The JSON could not be parsed",
    description:
      "Check for a missing comma, quote or bracket. Horizon collections and bare arrays are both accepted."
  },
  invalid_shape: {
    title: "The JSON is not a transaction batch",
    description:
      "Provide an array of records, an object with a records array, a Horizon _embedded.records collection, or one record that has a hash."
  },
  invalid_records: {
    title: "One or more records are invalid",
    description: "Fix the listed rows and fields, then build the statement again. No totals are shown while a row is invalid."
  },
  file_read_failed: {
    title: "The file could not be read",
    description: "Choose the JSON file again. If it was moved or the permission was revoked, pick a file that is still available."
  }
};
