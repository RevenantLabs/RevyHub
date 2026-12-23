import {
  MAX_CONFIRMATIONS,
  MAX_FILE_BYTES,
  MAX_INPUT_LENGTH,
  MAX_SUBMISSIONS
} from "@/features/settlement-delay/schema";
import type {
  RecordIssueCode,
  ReportOutcome,
  SettlementDelayErrorCode
} from "@/features/settlement-delay/types";

export const copy = {
  formLabel: "Submission and confirmation records",
  formHint: `Paste a JSON object with submissions and confirmations arrays. Timestamps are Unix milliseconds as strings or ISO-8601 with a zone. Delays are reported in milliseconds. Up to ${MAX_SUBMISSIONS.toLocaleString("en-US")} submissions and ${MAX_CONFIRMATIONS.toLocaleString("en-US")} confirmations. Never paste a secret key that starts with S.`,
  formPlaceholder:
    '{\n  "submissions": [{ "network": "testnet", "hash": "…64 hex…", "submittedAt": "1000" }],\n  "confirmations": [{ "network": "testnet", "hash": "…64 hex…", "confirmedAt": "1500" }]\n}',
  fileLabel: "Or choose a JSON file",
  fileHint: `Read in your browser only, never uploaded. Up to ${Math.floor(MAX_FILE_BYTES / 1_000_000)} MB.`,
  submit: "Build delay report",
  loadSample: "Load annotated sample",
  reset: "Reset",
  loadingTitle: "Building the delay report",
  loadingDescription: "Joining submissions to confirmations locally. No network request is made.",

  emptyTitle: "No settlement records checked yet",
  emptyDescription:
    "Paste timestamped submissions and ledger confirmations, or load the annotated sample. Correlation, delays and percentiles are computed in your browser — nothing is uploaded, signed or submitted.",

  sampleTitle: "Annotated sample",
  sampleDescription:
    "The sample includes a retry, a missing confirmation, a clock-skew row with a negative delay, and two ordinary confirmations. Load it to see the expected percentiles, then replace it with your own records.",
  sampleExpectedTitle: "Expected output for the sample",
  sampleExpectedBody:
    "First-attempt sample size 3; p50 3000 ms, p90/p95/p99 5000 ms. Last-attempt sample size 3; p50 1500 ms, p90/p95/p99 5000 ms. One missing confirmation and one negative duration stay out of the percentiles.",

  summaryTitle: "Summary",
  detailTitle: "Detail",
  viewTabsLabel: "Report views",
  summaryTab: "Summary",
  detailTab: "Detail",

  outcomeCompleteTitle: "Every confirmed payment has a usable delay",
  outcomeCompleteDescription:
    "First-attempt and last-attempt delays below use only non-negative durations from confirmed payments.",
  outcomeEmptyTitle: "No records to report",
  outcomeEmptyDescription:
    "The document parsed, but both arrays were empty. Add submission and confirmation records, then build the report again.",
  outcomeIncompleteTitle: "Incomplete evidence",
  outcomeIncompleteDescription:
    "Some payments have no matching confirmation, a confirmation with no submission, or a negative duration from clock skew. Those rows are listed in Detail and are kept out of the percentiles.",

  summaryFirstSample: "First-attempt sample size",
  summaryLastSample: "Last-attempt sample size",
  summaryConfirmed: "Confirmed payments",
  summaryIncomplete: "Incomplete evidence rows",
  summaryInvalidDurations: "Invalid durations excluded",
  summarySource: "Source",
  sourcePasted: "Pasted text",
  sourceSample: "Loaded sample records",
  sourceFile: (name: string) => `File: ${name}`,

  firstSeriesTitle: "First-attempt delays",
  lastSeriesTitle: "Last-attempt delays",
  percentileCaption: "Nearest-rank percentiles of confirmed payments with a non-negative delay",
  columnPercentile: "Percentile",
  columnDelay: "Delay",
  percentileEmpty: "No valid delays in this series, so percentiles are not computed.",
  p50: "p50",
  p90: "p90",
  p95: "p95",
  p99: "p99",

  confirmedPaymentsTitle: "Confirmed payments",
  confirmedPaymentsCaption: "Each finding links back to the joined source row",
  columnNetwork: "Network",
  columnHash: "Transaction hash",
  columnFirstDelay: "First-attempt delay",
  columnLastDelay: "Last-attempt delay",
  columnSource: "Source row",
  openSource: (network: string, hash: string) => `Open joined row for ${network} ${hash}`,
  delayExcluded: "Excluded — invalid duration",
  delayUnavailable: "Unavailable",

  joinTitle: "Joined submissions and confirmations",
  joinCaption: "Retries stay listed; each identity keeps at most one confirmation",
  joinEmpty: "There are no joined rows.",
  columnStatus: "Status",
  columnRetries: "Submission timestamps",
  columnConfirmation: "Confirmation",
  columnLedger: "Ledger",
  columnIssuer: "Asset issuer",
  columnExclusions: "Exclusions",
  statusConfirmed: "confirmed",
  statusMissing: "missing confirmation",
  statusOrphan: "orphan confirmation",
  retryList: (stamps: string[]) => stamps.join(", "),
  noConfirmation: "None",
  noLedger: "—",
  noIssuer: "—",
  noExclusions: "None",
  exclusionDuplicate: (index: number) =>
    `Duplicate confirmation at confirmations row ${index} was dropped so the identity is counted once.`,
  exclusionNegativeFirst: "First-attempt delay is negative and is excluded from percentiles.",
  exclusionNegativeLast: "Last-attempt delay is negative and is excluded from percentiles.",

  limitsTitle: "What this does not do",
  limitsDescription:
    "Every check is offline. This tool does not query Horizon, does not decide whether a hash was actually submitted, and does not convert delays into ledger close times. Confirm the source logs before acting on a percentile.",

  inputLimitHint: `Pasted text is capped at ${MAX_INPUT_LENGTH.toLocaleString("en-US")} characters.`,
  secretRedacted: "Secret key — not shown",

  issueLine: (collection: string, index: number | null, field: string, advice: string) =>
    index === null
      ? `${collection} field ${field}: ${advice}`
      : `${collection} row ${index}, field ${field}: ${advice}`
} as const;

export const recordIssueCopy: Record<RecordIssueCode, string> = {
  not_an_object: "This entry must be a JSON object with network, hash and a timestamp.",
  missing_field: "This field is missing or empty. Add the value and build the report again.",
  unexpected_type: "This field must be a string. Timestamps and ledger numbers stay strings so large integers are not rounded.",
  secret_key_field:
    "This field held a secret key, which was discarded and never displayed. Remove it and treat that key as compromised.",
  invalid_network:
    "Network must be exactly testnet, mainnet, public or futurenet. The join does not treat public and mainnet as the same identity.",
  invalid_hash: "A transaction hash is 64 hexadecimal characters. Re-copy the whole hash.",
  invalid_timestamp:
    "Use Unix milliseconds as a digit string, or an ISO-8601 timestamp with Z or a numeric offset.",
  invalid_ledger: "Ledger must be a decimal integer string with no sign, spaces or leading zeros.",
  invalid_asset_issuer:
    "The asset issuer is not a valid Stellar public address. Re-copy the issuing account's G… address."
};

export const outcomeCopy: Record<ReportOutcome, { title: string; description: string }> = {
  complete: {
    title: copy.outcomeCompleteTitle,
    description: copy.outcomeCompleteDescription
  },
  empty: {
    title: copy.outcomeEmptyTitle,
    description: copy.outcomeEmptyDescription
  },
  incomplete: {
    title: copy.outcomeIncompleteTitle,
    description: copy.outcomeIncompleteDescription
  }
};

export const errorCopy: Record<SettlementDelayErrorCode, { title: string; description: string }> = {
  empty_input: {
    title: "Add records first",
    description: "Paste JSON or choose a file, or load the annotated sample, then build the report."
  },
  invalid_input: {
    title: "That file is not JSON text",
    description:
      "It contains bytes no text file has. Re-save the records as UTF-8 JSON and try again."
  },
  input_too_large: {
    title: "That input is over the limit",
    description: `The document must stay under ${MAX_INPUT_LENGTH.toLocaleString("en-US")} characters and ${Math.floor(MAX_FILE_BYTES / 1_000_000)} MB. Split the export into smaller batches.`
  },
  secret_key_rejected: {
    title: "A secret key was rejected",
    description:
      "A value starting with S was discarded and is not shown. Remove every secret key, treat it as compromised, and paste only public hashes and timestamps."
  },
  invalid_json: {
    title: "The JSON could not be parsed",
    description:
      "Check for a missing comma, quote or bracket. The parser stops at the first syntax error and does not guess the intended shape."
  },
  invalid_shape: {
    title: "The document shape is wrong",
    description:
      "The top level must be an object with submissions and confirmations arrays. See the hint under the input for the required fields."
  },
  invalid_records: {
    title: "Some records need a fix",
    description: "Correct the rows and fields listed below, then build the report again."
  },
  too_many_records: {
    title: "There are too many records",
    description: `Stay within ${MAX_SUBMISSIONS.toLocaleString("en-US")} submissions and ${MAX_CONFIRMATIONS.toLocaleString("en-US")} confirmations. Split the export and report each batch.`
  },
  file_read_failed: {
    title: "The file could not be read",
    description: "Choose the file again. If it was moved or permission was revoked, pick a local copy."
  }
};
