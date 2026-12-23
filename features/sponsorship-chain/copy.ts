import type { ChainErrorCode, FindingCode } from "@/features/sponsorship-chain/types";
export const copy = {
  formLabel: "Decoded transaction JSON",
  formHint: "Paste a JSON object with transactionSource and operations. Up to 100 operations and 65,536 characters. All work stays in this tab.",
  loadSample: "Load annotated sample",
  chooseFile: "Load local JSON file",
  submit: "Validate chain",
  clear: "Reset",
  pending: "Checking…",
  emptyTitle: "No chain checked yet",
  emptyDescription: "Load the sample or paste a decoded transaction to inspect sponsorship pairs.",
  pairsTitle: "Sponsorship findings",
  inputsTitle: "Normalized operations",
  complete: "All sponsorship begins have matching ends",
  incomplete: "Incomplete evidence or conflicting sponsorship",
  emptyResult: "No sponsorship operations found",
  emptyResultHint: "The input was valid, but contains no begin or end sponsorship operations.",
  unsupported: "Other operation (shown for context)",
  rawFields: "Decoded fields (exact strings)",
  begin: "Begin",
  end: "End",
  source: "Effective source",
  inherited: "Inherited from transaction",
  explicit: "Explicit operation source",
  sponsored: "Sponsored account",
  sponsor: "Sponsor",
  network: "Network label",
  row: "Operation",
  detail: "Finding detail",
  noEnd: "No matching end",
  noBegin: "No matching begin",
  sampleNote: "Sample: operation 1 begins sponsorship from the transaction source for a new account; operation 2 creates that account using the inherited transaction source; operation 3 ends sponsorship from the new account. Expected: one matched pair (1 → 3); the create-account row remains visible for context.",
  fileTooLarge: "The selected file exceeds the 65,536-character limit. Choose a smaller JSON file."
} as const;
export const errorCopy: Record<ChainErrorCode, { title: string; description: string }> = {
  empty_input: { title: "Enter a transaction", description: "Paste decoded transaction JSON or load the sample." },
  input_too_large: { title: "Input exceeds the limit", description: "Reduce the JSON to 65,536 characters or fewer." },
  invalid_json: { title: "JSON could not be parsed", description: "Check brackets, quotes and commas in the input field." },
  invalid_shape: { title: "Transaction shape is incomplete", description: "Provide transactionSource and an operations array; network is optional." },
  invalid_account: { title: "Account address is invalid", description: "Use a valid public G or M address in the named field and row." },
  invalid_operation: { title: "Operation type is missing", description: "Give each operation row a nonempty type." },
  invalid_number: { title: "Use exact integer strings", description: "Quote numeric amounts, IDs and sequence values so JSON cannot round them." },
  too_many_operations: { title: "Too many operations", description: "Keep at most 100 operation rows." },
  secret_key: { title: "Secret key refused", description: "Remove the secret key and use public account addresses only. The input has been cleared." }
};
export const findingCopy: Record<FindingCode, string> = {
  paired: "Matched begin and end",
  unmatched_end: "End has no active begin for its effective source",
  missing_end: "Begin has no matching final end",
  duplicate_begin: "This account already has an active sponsor",
  recursive_conflict: "This sponsorship would conflict with an active sponsorship chain"
};
export const fieldNames: Record<string, string> = {
  input: "Input",
  transactionSource: "transactionSource",
  network: "network",
  operations: "operations",
  type: "type",
  source: "source",
  sponsoredId: "sponsoredId",
  amount: "amount",
  startingBalance: "startingBalance",
  sequence: "sequence"
};
