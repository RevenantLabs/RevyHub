export type Semantics = "inclusive" | "exclusive";
export type ErrorCode = "empty_input" | "input_too_large" | "invalid_json" | "invalid_field" | "invalid_row" | "duplicate_stream" | "sensitive_input" | "unexpected_failure";
export interface Issue { code: ErrorCode; at: string }
export interface Stream { id: string; checkpoint: bigint; semantics: Semantics; row: number }
export interface Input { network: string; target: bigint; oldest: bigint; latest: bigint; maxBatch: bigint; limit: number; streams: Stream[] }
export interface Batch { start: string; end: string; count: string }
export interface StreamPlan { id: string; row: number; checkpoint: string; semantics: Semantics; next: string; status: "ready" | "tip" | "missing_history" | "outside_retention" | "incomplete_evidence"; missing?: Batch; batches: Batch[]; totalBatches: string; truncated: boolean }
export interface Report { network: string; target: string; oldest: string; latest: string; status: "ready" | "empty" | "incomplete_evidence"; streams: StreamPlan[]; batchCount: number; truncatedStreams: number }
