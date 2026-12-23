import type { ContinuityErrorCode } from "@/features/ledger-continuity/types";
export const copy = {
  rowLabel: "Row", formLabel: "Ledger header JSON", formHint: "Paste a JSON array or a Horizon export with records or _embedded.records. Each row needs network (or a wrapper network), sequence, hash and prev_hash. Maximum 1 MB and 1,000 rows.",
  fileLabel: "Load local JSON file", sample: "Load annotated sample", analyze: "Analyze headers", reset: "Reset", loading: "Checking local headers…",
  emptyTitle: "No report yet", emptyDescription: "Load the sample, paste public ledger headers or choose a local JSON file. All processing stays in this tab.",
  summaryTitle: "Continuity summary", inputRows: "Input rows", duplicateCount: "Identical duplicates", conflictCount: "Conflicting sequences", networkCount: "Networks",
  linked: "Observed local links match across the supplied adjacent headers. This does not establish consensus or authenticity.",
  incomplete: "Incomplete evidence: gaps, conflicts, broken links or too few adjacent headers prevent a continuous local chain. This does not establish consensus or authenticity.",
  empty: "No headers in this valid input. Add rows to inspect continuity.",
  indexTitle: "Normalized header index", rangesTitle: "Ranges and findings", sourceRows: "Source rows", unique: "One variant", conflict: "Conflicting variants", duplicate: "Identical duplicate rows", gap: "Missing sequence interval", mismatch: "Previous-hash mismatch", range: "Locally linked range", network: "Network", sequence: "Sequence", hash: "Hash", prevHash: "Previous hash", noFindings: "No gaps or broken links in the supplied rows.",
  sampleNote: "Sample: rows 1–5 are deliberately shuffled. Row 3 duplicates row 1; row 4 forks at sequence 102. Sequences 101 and 103 are absent. Expected: two one-ledger gaps, one conflict, one duplicate, and three isolated ranges.",
  readError: "The file could not be read. Choose a local UTF-8 JSON file and try again."
} as const;
export const errorCopy: Record<ContinuityErrorCode, string> = {
  too_large: "Input exceeds 1 MB. Split the export and try again.", invalid_json: "Enter valid JSON and check commas and quotes.",
  invalid_shape: "Use a JSON array or an object with records or _embedded.records; each row must be an object.",
  too_many_rows: "Input exceeds 1,000 rows. Split the export and try again.",
  missing_field: "Add the required field to this row.", invalid_network: "Provide a nonempty network name (up to 128 characters) in this row or its wrapper.",
  invalid_sequence: "Use a positive decimal integer. Large sequences must be quoted strings to preserve precision.",
  invalid_hash: "Use a 64-character hexadecimal hash in this field.",
  seed_rejected: "A Stellar seed-like value was detected. Remove it before loading public header data."
};
