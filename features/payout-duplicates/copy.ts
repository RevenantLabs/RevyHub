import type {
  MemoType,
  NetworkName,
  OverlapKind,
  PayoutDuplicatesErrorCode
} from "@/features/payout-duplicates/types";

export const copy = {
  formLabel: "Earlier and next payout batches JSON",
  formHint:
    "Paste one JSON document with earlier and next batches. Processing stays in this browser. Secret keys are rejected.",
  submit: "Review payout duplicates",
  processing: "Reviewing locally…",
  loadSample: "Load annotated sample",
  replaceHint: "Edit the JSON to replace the sample with your own public payout data.",
  reset: "Reset",
  sampleTitle: "Annotated sample",
  sampleNotes:
    "The sample pairs one exact retry, keeps a second identical payout as an intentional repeat, treats differing muxed IDs as different payees, and flags a reused reference whose amount changed. Loading the sample replaces the form. Reset clears the form and any previous result.",
  emptyTitle: "No review yet",
  emptyDescription:
    "Load the annotated sample or paste two payout batches. The tool normalizes destination, network, memo type, issuer and amount, then pairs exact matches one to one.",
  resultTitle: "Payout duplicate review",
  summaryTab: "Summary",
  detailTab: "Detail",
  tabsLabel: "Review views",
  fingerprintTitle: "Normalized payouts",
  overlapTitle: "Batch overlap",
  exclusionTitle: "Normalization notes",
  noExclusions: "Every field was already in canonical form.",
  exactMatchTitle: "Exact matches",
  referenceConflictTitle: "Reference conflicts",
  intentionalRepeatTitle: "Intentional repeats",
  unmatchedEarlierTitle: "Unmatched earlier rows",
  unmatchedNextTitle: "Unmatched next rows",
  noExactMatches: "No exact one-to-one matches.",
  noReferenceConflicts: "No reused references with a changed payment.",
  noIntentionalRepeats: "No extra copies of the same payment.",
  noUnmatchedEarlier: "Every earlier row was paired or explained.",
  noUnmatchedNext: "Every next row was paired or explained.",
  retainedRowsLabel: "Rows retained",
  exactCountLabel: "Exact matches",
  conflictCountLabel: "Reference conflicts",
  repeatCountLabel: "Intentional repeats",
  networkLabel: "Network",
  networkAbsent: "Not supplied",
  nativeIssuer: "None (native)",
  sourceLink: "Source",
  fingerprintKeyLabel: "Fingerprint",
  originalDestinationLabel: "Original destination",
  normalizedDestinationLabel: "Normalized destination",
  muxedIdLabel: "Muxed ID",
  noMuxedId: "Not muxed",
  memoTypeLabel: "Memo type",
  issuerLabel: "Issuer",
  amountLabel: "Amount",
  occurrenceLabel: "Occurrence in the next batch",
  issuesTitle: "Fix these fields",
  emptyResultTitle: "Empty result",
  emptyResultDescription:
    "Both batches parsed, but neither listed any payout rows. Add rows to each batch and review again.",
  incompleteTitle: "Incomplete evidence",
  incompleteDescription:
    "One batch listed no rows, so retries cannot be judged. Supply at least one row in both the earlier and next batches.",
  neverDeleted:
    "Rows are annotated in place. The review never deletes a payout automatically.",
  noChangedFields: "none",
  overlapNames: {
    exact_match: "Exact match",
    reference_conflict: "Reference conflict",
    intentional_repeat: "Intentional repeat",
    unmatched_earlier: "Unmatched earlier row",
    unmatched_next: "Unmatched next row"
  } satisfies Record<OverlapKind, string>,
  memoTypeNames: {
    none: "none",
    text: "text",
    id: "id",
    hash: "hash",
    return: "return"
  } satisfies Record<MemoType, string>,
  networkNames: {
    testnet: "testnet",
    public: "public",
    futurenet: "futurenet"
  } satisfies Record<NetworkName, string>
} as const;

export const errorCopy: Record<PayoutDuplicatesErrorCode, { title: string; description: string }> = {
  empty_input: {
    title: "Paste a document first",
    description: "Load the annotated sample or paste JSON that contains earlier and next payout batches."
  },
  input_too_large: {
    title: "That document is too large",
    description: "Keep the pasted JSON under 80,000 characters and try again."
  },
  secret_key_rejected: {
    title: "Remove the secret key",
    description: "This tool only accepts public data. Delete any value that starts with S and paste public identifiers instead."
  },
  malformed_json: {
    title: "The JSON could not be parsed",
    description: "Check commas, quotes and braces, then paste a single JSON object."
  },
  invalid_document: {
    title: "The document shape is not supported",
    description: "Use an object with earlier and next batches. See the annotated sample for the accepted layout."
  },
  missing_earlier_batch: {
    title: "Add the earlier batch",
    description: "Include earlier.rows with the payouts that were already considered."
  },
  missing_next_batch: {
    title: "Add the next batch",
    description: "Include next.rows with the payouts waiting for approval."
  },
  invalid_batch_id: {
    title: "A batch id is not valid",
    description: "Use a non-empty batch id of at most 64 characters."
  },
  invalid_network: {
    title: "The network is not supported",
    description: "Use testnet, public, mainnet, futurenet, or the matching network passphrase on the document or each row."
  },
  too_many_rows: {
    title: "A batch has too many rows",
    description: "Keep each batch at 400 rows or fewer and try again."
  },
  invalid_row: {
    title: "A payout row is not an object",
    description: "Each row must be an object with destination and amount. Check the referenced row."
  },
  invalid_destination: {
    title: "A destination is not valid",
    description: "Use a public G address or a muxed M address. Do not paste a secret key."
  },
  invalid_amount: {
    title: "An amount is not valid",
    description: "Use a positive decimal string with at most seven places. Do not use scientific notation."
  },
  invalid_issuer: {
    title: "An issuer is not valid",
    description: "Use the public G address of the asset issuer, or omit the issuer for native XLM."
  },
  invalid_asset_code: {
    title: "An asset code is not valid",
    description: "Use native, XLM, or an alphanumeric asset code of 1 to 12 characters."
  },
  missing_issuer: {
    title: "A credit asset is missing its issuer",
    description: "Add the public issuer address for every non-native asset."
  },
  unexpected_issuer_for_native: {
    title: "A native payout includes an issuer",
    description: "Remove the issuer from XLM or native rows. Native payouts have no issuer."
  },
  invalid_memo_type: {
    title: "A memo type is not supported",
    description: "Use none, text, id, hash or return, or the matching MEMO_ aliases."
  },
  invalid_reference: {
    title: "A payment reference is not valid",
    description: "Keep references at 64 characters or fewer and do not paste a secret key as a reference."
  },
  empty_result: {
    title: "Empty result",
    description: "Both batches listed no rows. Add payout rows and review again."
  },
  incomplete_evidence: {
    title: "Evidence is incomplete",
    description: "Supply rows in both batches. A missing batch cannot prove a retry."
  },
  unexpected_failure: {
    title: "The review did not complete",
    description: "Reset the form, paste public JSON again, and retry. Do not include secret keys."
  }
};

export function issueCopy(code: PayoutDuplicatesErrorCode): string {
  return errorCopy[code].description;
}
