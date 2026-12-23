import type { MetadataHistoryErrorCode } from "@/features/metadata-history/types";

export const copy = {
  formLabel: "Dated currency exports",
  formHint:
    "Paste a JSON document with code, issuer and dated stellar.toml exports. Processing stays in this browser. Secret keys are rejected.",
  formPlaceholder: '{\n  "code": "USDC",\n  "issuer": "G...",\n  "exports": []\n}',
  submit: "Review revisions",
  loadSample: "Load sample",
  replaceInput: "Replace with my input",
  reset: "Reset",
  emptyTitle: "No exports reviewed yet",
  emptyDescription:
    "Load the annotated sample or paste your own dated currency records. Matching uses asset code and issuer only.",
  loadingTitle: "Reading dated exports",
  resultTitle: "Revision history",
  summaryTitle: "Summary",
  detailTitle: "Detail",
  snapshotsTitle: "Normalized snapshots",
  revisionsTitle: "Field revisions",
  exclusionsLabel: "Excluded declarations",
  matchUnique: "Unique match",
  matchAbsent: "No match",
  matchAmbiguous: "Ambiguous duplicates",
  emptyResultTitle: "No field changes",
  emptyResultDescription:
    "Every dated export matched this asset uniquely, and display name, description, icon and status stayed the same.",
  incompleteTitle: "Incomplete evidence",
  incompleteDescription:
    "Some exports cannot be compared as a single history. Review the reasons below before treating any change as certain.",
  changesTitle: "Field-level changes",
  verificationNote:
    "Declared status, names and icons are copied from the exports. This tool does not verify the issuer or fetch any URL.",
  sampleAnnotationTitle: "Sample annotation",
  expectedOutputTitle: "Expected output",
  keyboardHint:
    "Use Tab to reach the summary list. Arrow keys move between findings. Enter or Space opens the detail. Escape returns to the summary.",
  sourceLink: "Source declaration",
  missingValue: "missing",
  emptyValue: "empty string",
  declarationLabel: "Declaration",
  snapshotDate: "Export date",
  fieldColumn: "Field",
  changeColumn: "Change",
  fromColumn: "From",
  toColumn: "To",
  noExclusions: "No declarations were excluded in this export.",
  formatTitle: "Accepted format",
  formatBody:
    "JSON object with asset code, issuer public key, and an exports array. Each export needs exportedAt (ISO date) and a toml string containing [[CURRENCIES]] tables. Limits: 200000 characters, 24 exports, 64 currency rows per export. Units are exact pasted strings; image URLs are never requested."
} as const;

export const errorCopy: Record<MetadataHistoryErrorCode, { title: string; description: string }> = {
  empty_input: {
    title: "Paste dated exports first",
    description: "Load the sample or paste a JSON document with code, issuer and exports."
  },
  input_too_large: {
    title: "That paste is too large",
    description: "Keep the document under 200000 characters and try again."
  },
  secret_rejected: {
    title: "A secret key was found",
    description: "Remove any seed that starts with S. This tool accepts public issuer keys only."
  },
  invalid_json: {
    title: "The paste is not valid JSON",
    description: "Fix the JSON syntax, then submit again. Line references appear when TOML inside an export is malformed."
  },
  invalid_document: {
    title: "The JSON document has the wrong shape",
    description: "Use an object with code, issuer and an exports array."
  },
  missing_code: {
    title: "Asset code is missing",
    description: "Add a code field with 1 to 12 letters or digits."
  },
  invalid_code: {
    title: "Asset code is not valid",
    description: "Use 1 to 12 alphanumeric characters in the code field."
  },
  missing_issuer: {
    title: "Issuer is missing",
    description: "Add the issuer public key that should be matched with the asset code."
  },
  invalid_issuer: {
    title: "Issuer is not a valid public key",
    description: "Paste a G... Ed25519 public key. Check the issuer field and try again."
  },
  missing_exports: {
    title: "No dated exports were provided",
    description: "Add at least one exports entry with exportedAt and toml."
  },
  invalid_export: {
    title: "An export entry is incomplete",
    description: "Each exports item needs exportedAt and a toml string. Check the referenced path."
  },
  invalid_date: {
    title: "An export date is not valid",
    description: "Use an ISO date such as 2026-01-01 in exportedAt."
  },
  duplicate_export_date: {
    title: "Two exports share the same date",
    description: "Give each export a distinct exportedAt value so the timeline can be ordered."
  },
  too_many_exports: {
    title: "Too many dated exports",
    description: "Keep the document to 24 exports or fewer."
  },
  export_too_large: {
    title: "One export body is too large",
    description: "Keep each toml string under 50000 characters."
  },
  too_many_declarations: {
    title: "Too many currency rows in one export",
    description: "Keep each export to 64 [[CURRENCIES]] tables or fewer."
  },
  malformed_toml: {
    title: "A currency table could not be read",
    description: "Fix the referenced TOML line. Each key needs a quoted or bare value."
  },
  request_failed: {
    title: "The local review did not finish",
    description: "Reset the form and submit the document again. No network request is made."
  }
};
