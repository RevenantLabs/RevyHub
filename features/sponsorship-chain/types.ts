export type ChainErrorCode = "empty_input" | "input_too_large" | "invalid_json" | "invalid_shape" | "invalid_account" | "invalid_operation" | "invalid_number" | "too_many_operations" | "secret_key";
export interface InputProblem { code: ChainErrorCode; field: string; row?: number }
export interface ChainOperation { index: number; type: string; source: string | null; effectiveSource: string; inherited: boolean; sponsoredId: string | null; raw: Record<string, unknown> }
export interface ChainInput { transactionSource: string; operations: ChainOperation[]; network: string | null }
export type FindingCode = "paired" | "unmatched_end" | "missing_end" | "duplicate_begin" | "recursive_conflict";
export interface ChainFinding { code: FindingCode; beginIndex: number | null; endIndex: number | null; sponsor: string | null; sponsored: string }
export interface ChainResult { input: ChainInput; findings: ChainFinding[]; status: "empty" | "complete" | "incomplete"; unsupportedIndexes: number[] }
