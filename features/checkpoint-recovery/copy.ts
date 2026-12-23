import type { ErrorCode, StreamPlan, Report } from "./types";
export const copy = {
  title: "Indexer Checkpoint Recovery Plan",
  description: "Paste or load public checkpoint JSON. All calculations stay in this browser; retention bounds are supplied evidence, not a live provider check.",
  formLabel: "Checkpoint JSON", formHint: "Use decimal strings for ledgers. Include network, target, oldestRetained, latestRetained, maxBatch, maxBatches and streams.",
  fileLabel: "Load local JSON file", sample: "Load annotated sample", submit: "Plan replay", loading: "Planning…", reset: "Reset",
  emptyTitle: "Ready to plan", emptyDescription: "Load the sample or supply your own public checkpoint export.",
  resultTitle: "Recovery plan", rangeTitle: "1. Checkpoint ranges", batchTitle: "2. Replay batches",
  summary: "Plan summary", network: "Network", target: "Target ledger", retention: "Available retention", next: "First pending ledger", checkpoint: "Checkpoint", batchCount: "Visible batches", totalBatches: "Total required batches", source: (row: number) => `Source: streams[${row - 1}]`,
  openDetails: "Inspect stream and source", noStreams: "No streams were supplied. Add a stream to produce a plan.",
  noBatches: "No replay batches are needed. All supplied streams are at the target ledger.",
  incomplete: "Incomplete evidence: no replay batches are proposed for affected streams. Recover missing history or supply a retention window covering the target, then plan again.",
  truncated: (visible: number, total: string) => `Showing ${visible} of ${total} batches. Increase maxBatches or narrow the target to inspect the remainder.`,
  missing: (start: string, end: string) => `Missing retained history: ledgers ${start}–${end}. Recover this range from an archive before replay.`,
  status: { ready: "Ready", tip: "At target", missing_history: "History unavailable", outside_retention: "Outside retention", incomplete_evidence: "Target exceeds retention" } as Record<StreamPlan["status"], string>,
  reportStatus: { ready: "Ready", empty: "Empty result", incomplete_evidence: "Incomplete evidence" } as Record<Report["status"], string>,
  rejected: "Sensitive input discarded. Supply public checkpoint data only.", tooLargeFile: "File exceeds 64,000 bytes. Export fewer streams or split the file.", readError: "Could not read this file. Choose a local UTF-8 JSON file."
} as const;
export const errorCopy: Record<ErrorCode, { title: string; description: string }> = {
  empty_input: { title: "Input required", description: "Paste checkpoint JSON or load the sample." },
  input_too_large: { title: "Input too large", description: "Keep the JSON under 64,000 characters and at most 100 streams." },
  invalid_json: { title: "Invalid JSON", description: "Correct the JSON syntax, then plan again." },
  invalid_field: { title: "Invalid field", description: "Use a network label and decimal strings from 1 to 4294967295 for ledger values. maxBatches must be 1 to 500; retention bounds must increase." },
  invalid_row: { title: "Invalid stream row", description: "Use a unique short stream ID, a decimal checkpoint string, and inclusive or exclusive semantics. A checkpoint cannot exceed the target." },
  duplicate_stream: { title: "Duplicate stream ID", description: "Give each stream a distinct ID before planning." },
  sensitive_input: { title: "Sensitive input discarded", description: copy.rejected },
  unexpected_failure: { title: "Could not plan replay", description: "Check the input and try again." }
};
