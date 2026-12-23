export const MAX_INPUT_BYTES = 1_000_000;
export const MAX_ROWS = 1000;

export type ContinuityErrorCode = "too_large" | "invalid_json" | "invalid_shape" | "too_many_rows" | "missing_field" | "invalid_network" | "invalid_sequence" | "invalid_hash" | "seed_rejected";
export interface ValidationIssue { row?: number; field?: string }
export interface Header { network: string; sequence: string; hash: string; prevHash: string; row: number }
export interface HeaderGroup { network: string; sequence: string; variants: Header[]; duplicateRows: number[]; conflict: boolean }
export interface Gap { network: string; after: string; before: string; missingFrom: string; missingTo: string; count: string; rows: number[] }
export interface LinkIssue { network: string; from: string; to: string; expected: string; actual: string; rows: number[] }
export interface ContinuityRange { network: string; from: string; to: string; rows: number[] }
export interface NetworkReport { network: string; groups: HeaderGroup[]; gaps: Gap[]; links: LinkIssue[]; ranges: ContinuityRange[] }
export interface ContinuityReport { headers: Header[]; networks: NetworkReport[]; inputRows: number; duplicateCount: number; conflictCount: number; evidence: "empty" | "incomplete" | "linked" }
