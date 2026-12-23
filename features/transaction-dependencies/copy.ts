import {
  MAX_DRAFTS,
  MAX_FILE_BYTES,
  MAX_INPUT_LENGTH,
  MAX_OPERATIONS_PER_DRAFT
} from "@/features/transaction-dependencies/lib/limits";
import type {
  FieldIssueCode,
  ResultKind,
  TransactionDependenciesErrorCode,
  UnresolvedKind
} from "@/features/transaction-dependencies/types";

export const copy = {
  formLabel: "Decoded draft document",
  formHint: `Paste JSON in the revyhub.decoded-drafts.v1 format. Up to ${MAX_DRAFTS} drafts and ${MAX_OPERATIONS_PER_DRAFT} operations per draft. Never paste a secret key that starts with S, and never paste a signed envelope.`,
  formPlaceholder:
    '{\n  "format": "revyhub.decoded-drafts.v1",\n  "network": "testnet",\n  "drafts": []\n}',
  fileLabel: "Or choose a JSON file",
  fileHint: `Read in your browser only, never uploaded. Up to ${Math.floor(MAX_FILE_BYTES / 1_000_000)} MB.`,
  submit: "Map dependencies",
  reset: "Reset",
  loadSample: "Load sample",
  loadingTitle: "Reading the drafts",
  loadingDescription: "Extracting requirements and ordering constraints locally.",

  emptyTitle: "No drafts mapped yet",
  emptyDescription:
    "Paste a decoded draft document or load the sample. Account creation, trustlines and payments are inspected in your browser — nothing is signed, submitted or sent to the network.",

  sampleTitle: "Annotated sample",
  sampleDescription:
    "Three drafts: one creates the payee, one opens the payee's USDC trustline, and one pays USDC. Load it to see the expected order, then replace it with your own document.",
  sampleExpectedTitle: "Expected output for the sample",
  sampleExpectedBody:
    "Satisfiable order: create-payee, then open-trustline, then pay-payee. No cycles. No unresolved prerequisites. Evidence lists the source account, the issuer, and the source USDC trustline.",

  summaryTitle: "Summary",
  summaryNetwork: "Network",
  summaryDrafts: "Drafts",
  summaryKind: "Outcome",
  summaryEvidence: "Ledger evidence",
  summarySource: "Source",
  summaryOrdered: "Ordered drafts",
  summaryCycles: "Cycles",
  summaryUnresolved: "Unresolved items",
  evidencePresent: "Provided",
  evidenceAbsent: "Not provided",
  sourcePasted: "Pasted text",
  sourceSample: "Annotated sample",
  sourceFile: (name: string) => `File: ${name}`,

  emptyResultTitle: "No drafts in this document",
  emptyResultDescription:
    "The document is valid and contains no drafts, so there is nothing to order. Add at least one draft, or load the sample.",

  incompleteTitle: "Ledger evidence is incomplete",
  incompleteDescription:
    "Ledger evidence was omitted, so accounts and trustlines that no draft produces cannot be confirmed. Add an evidence object, or treat the listed items as unknown rather than missing.",

  unresolvedTitle: "Unresolved prerequisites",
  unresolvedDescription:
    "These drafts cannot be ordered until the listed accounts or trustlines exist. A cycle is listed separately and is never given a silent order.",

  cycleTitle: "Cycle detected",
  cycleDescription:
    "These drafts depend on each other. No order is shown for a cycle — break the loop by moving a create or trustline into an earlier independent draft.",

  orderedTitle: "Satisfiable order",
  orderedCaption: "Drafts that can run in this sequence. Operations inside each draft stay in their original order.",
  orderedEmpty: "No draft is fully satisfiable with the current evidence.",
  blockedTitle: "Drafts left unordered",
  blockedDescription: "These drafts wait on a cycle or an unresolved prerequisite.",

  requirementsTitle: "Draft requirements",
  requirementsCaption: "Normalized operations in the order they appear inside each draft",
  detailTitle: "Dependency detail",
  edgesTitle: "Ordering edges",
  edgesCaption: "Each edge means the producer draft must run before the consumer draft",
  exclusionsTitle: "Excluded operations",
  noExclusions: "No operations were excluded.",
  noEdges: "No cross-draft edges.",

  columnDraft: "Draft",
  columnOperation: "Operation",
  columnType: "Type",
  columnAccount: "Account",
  columnAsset: "Asset",
  columnAmount: "Amount",
  columnRequires: "Requires",
  columnProduces: "Produces",
  columnFrom: "Producer",
  columnTo: "Consumer",
  columnReason: "Reason",
  columnFinding: "Finding",
  columnSource: "Source",

  operationPosition: (draftId: string, index: number) => `${draftId} · operation ${index + 1}`,
  draftAnchor: (draftId: string) => `draft-${draftId}`,
  jumpToDraft: (draftId: string) => `Show source draft ${draftId}`,
  excludedOperation: (index: number, type: string) => `Operation ${index + 1} (${type}) is not a supported variant and was excluded.`,
  internallySatisfied: "satisfied inside this draft",
  needsAccount: (account: string) => `account ${account} must exist`,
  needsAbsent: (account: string) => `account ${account} must not already exist`,
  needsTrustline: (account: string, asset: string) => `${account} must hold ${asset}`,
  producesAccount: (account: string) => `creates account ${account}`,
  producesTrustline: (account: string, asset: string) => `opens ${asset} for ${account}`,
  cyclePath: (ids: readonly string[]) => ids.join(" → "),
  orderList: (ids: readonly string[]) => (ids.length ? ids.join(", ") : "none"),

  kindEmpty: "Empty result",
  kindOrdered: "Ordering found",
  kindIncomplete: "Incomplete evidence",
  kindUnresolved: "Unresolved prerequisites",
  kindCycle: "Cycle",

  typeCreateAccount: "Create account",
  typeChangeTrust: "Change trust",
  typePayment: "Payment",
  reasonAccount: "Account creation",
  reasonTrustline: "Trustline",
  assetNative: "XLM (native)",
  assetUnresolved: "Unresolved asset",

  limitsTitle: "What this does not do",
  limitsDescription:
    "This tool never looks at the network, never signs and never submits. It cannot tell you whether a ledger actually holds an account unless you paste that evidence, and it does not decode XDR by sending anything.",

  inputLimitHint: `Pasted text is capped at ${MAX_INPUT_LENGTH.toLocaleString("en-US")} characters.`,
  issuesTitle: "Fix these fields",
  secretCleared: "A secret key was removed from the form and is not shown."
} as const;

export const kindCopy: Record<ResultKind, string> = {
  empty: copy.kindEmpty,
  ordered: copy.kindOrdered,
  incomplete: copy.kindIncomplete,
  unresolved: copy.kindUnresolved,
  cycle: copy.kindCycle
};

export const fieldIssueCopy: Record<FieldIssueCode, string> = {
  missing_field: "This field is missing. Add it and map the drafts again.",
  invalid_field: "This field has the wrong shape. Use the documented decoded draft format.",
  invalid_address: "This is not a valid G… account. Re-copy the whole address. A value starting with S is rejected and never shown.",
  invalid_amount: "Use a decimal string with at most 7 places and no signs, spaces or exponents.",
  invalid_asset: "Name the asset as { \"code\": \"XLM\" } or { \"code\": \"USDC\", \"issuer\": \"G…\" }.",
  duplicate_draft_id: "Draft ids must be unique. Rename this draft.",
  too_many_drafts: `Keep the document at or under ${MAX_DRAFTS} drafts.`,
  too_many_operations: `Keep each draft at or under ${MAX_OPERATIONS_PER_DRAFT} operations, and the document at the documented total.`,
  empty_operations: "Each draft needs at least one operation."
};

export const unresolvedCopy: Record<UnresolvedKind, string> = {
  missing_account:
    "Evidence says this account does not exist, and no draft creates it. Add a createAccount draft that runs first, or list the account in evidence.",
  missing_trustline:
    "Evidence says this trustline is missing, and no draft opens it. Add a changeTrust draft that runs first, or list the trustline in evidence.",
  incomplete_account:
    "No evidence was provided, and no draft creates this account, so existence is unknown. Paste evidence or add a createAccount draft.",
  incomplete_trustline:
    "No evidence was provided, and no draft opens this trustline, so the line is unknown. Paste evidence or add a changeTrust draft.",
  account_already_exists:
    "Evidence already lists this account, so createAccount would fail. Remove the create operation or drop the account from evidence.",
  duplicate_producer:
    "More than one draft produces the same account or trustline. Keep a single producer so the order stays unambiguous."
};

export const errorCopy: Record<TransactionDependenciesErrorCode, { title: string; description: string }> = {
  empty_input: {
    title: "Add a decoded draft document first",
    description: "Paste JSON, choose a file, or load the sample, then map the drafts again."
  },
  invalid_input: {
    title: "That input is not a decoded draft document",
    description: "Paste a JSON object, not an array or a binary file. Re-save the file as UTF-8 JSON and try again."
  },
  input_too_large: {
    title: "That input is over the limit",
    description: `Stay under ${MAX_INPUT_LENGTH.toLocaleString("en-US")} characters, ${Math.floor(MAX_FILE_BYTES / 1_000_000)} MB, ${MAX_DRAFTS} drafts and ${MAX_OPERATIONS_PER_DRAFT} operations per draft.`
  },
  invalid_json: {
    title: "The JSON could not be parsed",
    description: "Check for a missing comma, quote or brace. The document must be one JSON object."
  },
  secret_key: {
    title: "A secret key was rejected",
    description:
      "Anything starting with S is treated as a secret and is never displayed. Replace it with the matching G… public account, and treat that key as compromised."
  },
  signed_material: {
    title: "Signed or secret material was rejected",
    description:
      "This tool only reads unsigned decoded drafts. Remove signatures, envelope XDR and secret fields, then paste the decoded operations again."
  },
  unsupported_format: {
    title: "That format is not supported",
    description: 'Set "format" to "revyhub.decoded-drafts.v1" and use the documented fields.'
  },
  invalid_document: {
    title: "The document has fields that need fixing",
    description: "Each problem below names the draft, operation or evidence path to correct."
  }
};
