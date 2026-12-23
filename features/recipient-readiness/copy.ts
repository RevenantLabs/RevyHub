import {
  MAX_FILE_BYTES,
  MAX_INPUT_LENGTH,
  MAX_PAYMENTS,
  MAX_SNAPSHOTS
} from "@/features/recipient-readiness/lib/limits";
import type {
  JoinKind,
  LedgerVerdict,
  RecipientReadinessErrorCode
} from "@/features/recipient-readiness/types";

export const copy = {
  formLabel: "Readiness document",
  formHint: `Paste JSON with asset, payments and snapshots. Amounts are decimal strings with at most 7 places. Up to ${MAX_PAYMENTS} payments and ${MAX_SNAPSHOTS} snapshots. Never paste a secret key that starts with S.`,
  formPlaceholder:
    '{ "asset": { "code": "CREDIT", "issuer": "G…" }, "payments": [], "snapshots": [] }',
  fileLabel: "Or choose a JSON file",
  fileHint: `Read in your browser only, never uploaded. Up to ${Math.floor(MAX_FILE_BYTES / 1_000_000)} MB.`,
  loadSample: "Load annotated sample",
  submit: "Review recipients",
  reset: "Reset",
  loadingTitle: "Reviewing recipients",
  loadingDescription: "Joining payments to snapshots and walking capacity in row order.",

  emptyTitle: "No recipient batch reviewed yet",
  emptyDescription:
    "Load the sample or paste your own JSON. The review stays in this browser — nothing is uploaded, signed or submitted.",

  sampleNoteTitle: "Annotated sample",
  sampleNote:
    "The sample pays CREDIT to several destinations. Row 1 fits. Rows 2 and 3 each fit alone but together exceed Bob's remaining capacity. Row 4 hits a restricted trustline. Row 5 has no snapshot. Row 6 returns to the issuer. Row 7 has a snapshot but no CREDIT trustline.",

  skipToSummary: "Skip to summary",
  skipToDetail: "Skip to detail",
  summaryTab: "Summary",
  detailTab: "Detail",
  viewsLabel: "Result views",

  summaryTitle: "Summary",
  summaryAsset: "Asset",
  summaryKind: "Evidence",
  summaryPayments: "Payment rows",
  summaryReady: "Can receive",
  summaryBlocked: "Blocked",
  summaryIncomplete: "Missing snapshots",
  summarySource: "Source",
  sourcePasted: "Pasted text",
  sourceFile: (name: string) => `File: ${name}`,
  kindEmpty: "Empty result — the document has no payment rows.",
  kindComplete: "Complete evidence for every destination in this batch.",
  kindIncomplete: "Incomplete evidence — at least one destination has no snapshot.",
  emptyResultTitle: "No payments to review",
  emptyResultDescription:
    "The document is valid, but the payments array is empty. Add at least one payment row and run the review again.",

  indexTitle: "Recipient index",
  indexCaption: "Each payment joined to its destination snapshot and trustline",
  indexHint: "Missing snapshots are incomplete evidence. Missing trustlines mean the account was supplied and does not hold this asset.",
  columnRow: "Row",
  columnDestination: "Destination",
  columnAmount: "Amount",
  columnJoin: "Join",
  columnTrustline: "Trustline",
  joinNone: "No matching trustline",
  joinIssuer: "Issuer — no trustline required",
  joinMissingSnapshot: "Snapshot not supplied",

  ledgerTitle: "Capacity ledger",
  ledgerCaption: "Findings in payment-row order, with remaining capacity after buying liabilities",
  ledgerHint: "Select a finding to jump to its source row. Capacity is walked in order, so later rows see earlier successful payments.",
  columnVerdict: "Verdict",
  columnRemaining: "Remaining before",
  columnBuying: "Buying liabilities",
  columnShortfall: "Shortfall",
  columnAdvice: "What this means",
  remainingUnknown: "—",
  jumpToRow: (row: number) => `Show source for row ${row}`,
  rowHeading: (row: number) => `Payment row ${row}`,
  detailTitle: "Detail",

  limitsTitle: "What this does not check",
  limitsDescription:
    "This review uses only the snapshots you paste. It cannot confirm that a snapshot is current, that a later ledger change will still leave room, or that the sending account can pay. Confirm live state before submitting anything.",

  inputLimitHint: `Pasted text is capped at ${MAX_INPUT_LENGTH.toLocaleString("en-US")} characters.`,
  issueRow: (row: number) => `See payment row ${row}.`,
  issueSnapshot: (index: number) => `See snapshot ${index}.`,
  issueTrustline: (index: number) => `See trustline ${index} on that snapshot.`,
  issueField: (field: string) => `Field: ${field}.`
} as const;

export const joinCopy: Record<JoinKind, string> = {
  issuer: "Issuer return path",
  joined: "Snapshot and trustline joined",
  missing_snapshot: "Missing snapshot",
  missing_trustline: "Missing trustline"
};

export const verdictCopy: Record<LedgerVerdict, string> = {
  ready: "Ready",
  issuer_return: "Issuer return",
  authorization_blocker: "Authorization blocker",
  capacity_shortfall: "Capacity shortfall",
  missing_trustline: "Missing trustline",
  missing_snapshot: "Missing snapshot"
};

export const verdictAdvice: Record<LedgerVerdict, string> = {
  ready: "This row fits the remaining capacity after buying liabilities.",
  issuer_return:
    "The destination is the asset issuer. The payment returns to the issuer and does not need a trustline.",
  authorization_blocker:
    "The trustline is not authorized to receive this asset. Ask the issuer to authorize it, or drop the row.",
  capacity_shortfall:
    "Earlier rows or buying liabilities already used the remaining room. Lower this amount or raise the trustline limit.",
  missing_trustline:
    "The snapshot is present, but it has no trustline for this asset. The destination must establish one before it can receive.",
  missing_snapshot:
    "No snapshot was supplied for this destination, so receive capacity cannot be confirmed. Add the account snapshot."
};

export const issueCopy: Record<RecipientReadinessErrorCode, string> = {
  empty_input: "Paste a JSON document or choose a file.",
  input_too_large: "Split the batch so it stays under the documented size limits.",
  invalid_input: "The input is not JSON text. Re-save it as UTF-8 JSON.",
  secret_key: "A secret key was discarded and is not shown. Replace it with the matching public address.",
  invalid_json: "The text is not valid JSON. Check commas, quotes and brackets.",
  invalid_document: "The top-level value must be a JSON object with asset, payments and snapshots.",
  missing_field: "This required field is missing.",
  invalid_asset_code: "An asset code is 1–12 letters or digits.",
  native_asset_unsupported: "This tool reviews one issued asset. Native XLM has no trustline.",
  invalid_issuer: "The issuer is not a valid G… public address.",
  invalid_payments: "payments must be an array.",
  invalid_snapshots: "snapshots must be an array.",
  too_many_rows: `Keep the batch at ${MAX_PAYMENTS} payment rows or fewer.`,
  too_many_snapshots: `Keep the batch at ${MAX_SNAPSHOTS} snapshots or fewer.`,
  invalid_payment: "Each payment must be an object with destination and amount.",
  invalid_destination: "The destination is not a valid G… public address.",
  invalid_amount: "Use a positive decimal string with at most 7 places — not a JSON number.",
  invalid_snapshot: "Each snapshot must be an object with an account id and optional balances.",
  invalid_snapshot_account: "The snapshot account id is not a valid G… public address.",
  duplicate_snapshot: "Each destination may appear once in snapshots.",
  invalid_trustline: "This trustline row is incomplete or does not name a valid asset.",
  invalid_trustline_amount: "Trustline amounts must be decimal strings with at most 7 places, including zero.",
  invalid_authorization: "is_authorized must be a boolean."
};

export const errorCopy: Record<RecipientReadinessErrorCode, { title: string; description: string }> = {
  empty_input: {
    title: "Add a readiness document first",
    description: "Paste JSON or load the annotated sample, then run the review again."
  },
  input_too_large: {
    title: "That input is over the limit",
    description: `Keep the document under ${MAX_INPUT_LENGTH.toLocaleString("en-US")} characters and ${Math.floor(MAX_FILE_BYTES / 1_000_000)} MB, with at most ${MAX_PAYMENTS} payments.`
  },
  invalid_input: {
    title: "That file is not JSON text",
    description: "It contains bytes no text file has. Re-save it as UTF-8 JSON and try again."
  },
  secret_key: {
    title: "A secret key was rejected",
    description:
      "Values that start with S are refused before any checksum check and are never displayed. Paste public G… addresses only, and treat that key as compromised."
  },
  invalid_json: {
    title: "The JSON could not be parsed",
    description: "Fix the syntax, then run the review again."
  },
  invalid_document: {
    title: "The document shape is wrong",
    description: "Supply a JSON object with asset, payments and snapshots."
  },
  missing_field: {
    title: "A required field is missing",
    description: "Add the missing field named below and run the review again."
  },
  invalid_asset_code: {
    title: "The asset code is not valid",
    description: "Use 1–12 letters or digits for the issued asset code."
  },
  native_asset_unsupported: {
    title: "Native XLM is out of scope",
    description: "This review is for one issued asset and its trustlines. Name a credit asset and its issuer."
  },
  invalid_issuer: {
    title: "The asset issuer is not valid",
    description: "Re-copy the issuing account's G… address."
  },
  invalid_payments: {
    title: "payments must be an array",
    description: "Wrap each destination and amount in the payments array."
  },
  invalid_snapshots: {
    title: "snapshots must be an array",
    description: "Supply one snapshot object per destination account you have evidence for."
  },
  too_many_rows: {
    title: "Too many payment rows",
    description: `Split the batch into groups of ${MAX_PAYMENTS} rows or fewer.`
  },
  too_many_snapshots: {
    title: "Too many snapshots",
    description: `Supply at most ${MAX_SNAPSHOTS} account snapshots.`
  },
  invalid_payment: {
    title: "A payment row is not an object",
    description: "Each payment needs destination and amount fields."
  },
  invalid_destination: {
    title: "A destination address is not valid",
    description: "Re-copy the full G… address. A single altered character breaks the checksum."
  },
  invalid_amount: {
    title: "A payment amount is not valid",
    description: "Use a positive decimal string with at most 7 decimal places. JSON numbers are refused."
  },
  invalid_snapshot: {
    title: "A snapshot is not valid",
    description: "Each snapshot needs a G… account id and, when present, a balances array."
  },
  invalid_snapshot_account: {
    title: "A snapshot account id is not valid",
    description: "Re-copy the destination's G… address into accountId."
  },
  duplicate_snapshot: {
    title: "A destination snapshot is repeated",
    description: "Keep one snapshot per account so the join is unambiguous."
  },
  invalid_trustline: {
    title: "A trustline row is not valid",
    description: "Each credit trustline needs asset code, issuer, amounts and authorization."
  },
  invalid_trustline_amount: {
    title: "A trustline amount is not valid",
    description: "Write balance, limit and liabilities as decimal strings, not JSON numbers."
  },
  invalid_authorization: {
    title: "A trustline authorization flag is not valid",
    description: "Set is_authorized to true or false."
  }
};
