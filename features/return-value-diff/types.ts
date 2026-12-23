/** Which of the two pasted simulation captures a value or failure belongs to. */
export type CaptureSide = "before" | "after";

/**
 * Failures that stop a comparison from being produced.
 *
 * Unsupported ScVal variants and a missing retval on an otherwise readable
 * capture are not errors: they become incomplete evidence on a successful
 * report, so the rest of the comparison is still shown.
 */
export type ReturnValueDiffErrorCode =
  | "empty_input"
  | "secret_key"
  | "too_large"
  | "invalid_json"
  | "invalid_capture"
  | "invalid_scval"
  | "out_of_range"
  | "too_deep"
  | "too_many"
  | "duplicate_map_key";

/** Where in the pasted text the user should look. */
export interface ReturnValueDiffErrorDetail {
  field: CaptureSide;
  /** 1-based line in the pasted text, when the failure can be located. */
  line?: number;
  /** Nested path such as `retval.scvMap[1].key`. */
  path?: string;
}

export type IntegerKind =
  | "u32"
  | "i32"
  | "u64"
  | "i64"
  | "u128"
  | "i128"
  | "u256"
  | "i256"
  | "timepoint"
  | "duration";

export type TypedKind =
  | "bool"
  | "void"
  | IntegerKind
  | "bytes"
  | "string"
  | "symbol"
  | "address"
  | "error"
  | "vec"
  | "map"
  | "unsupported";

export interface MapEntry {
  key: TypedValue;
  value: TypedValue;
}

/**
 * A decoded ScVal. Integer payloads are decimal strings so widths above
 * `Number.MAX_SAFE_INTEGER` stay exact.
 */
export type TypedValue =
  | { kind: "bool"; value: boolean }
  | { kind: "void" }
  | { kind: IntegerKind; value: string }
  | { kind: "bytes"; hex: string }
  | { kind: "string"; value: string }
  | { kind: "symbol"; value: string }
  | { kind: "address"; value: string }
  | { kind: "error"; code: string }
  | { kind: "vec"; items: TypedValue[] }
  | { kind: "map"; entries: MapEntry[] }
  | { kind: "unsupported"; typeName: string };

export type CaptureStatus = "failed" | "empty" | "value" | "incomplete";

export type ExclusionReason = "unsupported_variant" | "missing_retval";

export interface Exclusion {
  path: string;
  reason: ExclusionReason;
  typeName?: string;
}

/** One simulation capture after decoding, without comparing it yet. */
export interface NormalizedCapture {
  side: CaptureSide;
  status: CaptureStatus;
  /** Simulation error text when the host reported a failed run. */
  error: string | null;
  value: TypedValue | null;
  exclusions: Exclusion[];
}

export type DeltaStatus =
  | "unchanged"
  | "changed"
  | "added"
  | "removed"
  | "type_changed"
  | "unknown";

export interface ValueDelta {
  path: string;
  status: DeltaStatus;
  before: string | null;
  after: string | null;
  beforeType: string | null;
  afterType: string | null;
  children: ValueDelta[];
  /** True when this node and every descendant stayed the same. */
  collapsed: boolean;
}

export interface ReturnValueReport {
  before: NormalizedCapture;
  after: NormalizedCapture;
  root: ValueDelta;
  counts: Record<DeltaStatus, number>;
  /** Both sides decoded fully and every compared path matched. */
  identical: boolean;
  /** Both simulations succeeded and both returned void. */
  emptyResult: boolean;
  /** At least one side could not be fully decoded. */
  incomplete: boolean;
  /** One simulation failed and the other returned void. */
  failedVsEmpty: boolean;
}

export interface RawReturnValueInput {
  before: string;
  after: string;
}

export interface BoundedCaptureText {
  before: string;
  after: string;
}
