import type {
  ComparisonSide,
  ResponseShapesErrorCode,
  ResponseShapesErrorDetail
} from "@/features/response-shapes/types";

/** Codes that describe the pasted document rather than a sampled shape. */
const INPUT_CODES: readonly ResponseShapesErrorCode[] = [
  "empty_input",
  "secret_key",
  "input_too_large",
  "malformed_json",
  "invalid_shape",
  "too_many_samples",
  "too_deep",
  "too_many_nodes",
  "invalid_sample",
  "duplicate_id"
];

export function isInputProblem(code: ResponseShapesErrorCode): boolean {
  return INPUT_CODES.includes(code);
}

/** True when the failure names a sample row the user can open. */
export function hasRowReference(detail: ResponseShapesErrorDetail | undefined): boolean {
  return typeof detail?.row === "number" && detail.row > 0;
}

export function fieldLabel(detail: ResponseShapesErrorDetail | undefined): string | undefined {
  if (!detail?.field) return undefined;
  if (detail.side && detail.row) return `${detail.side} row ${detail.row} · ${detail.field}`;
  if (detail.side) return `${detail.side} · ${detail.field}`;
  return detail.field;
}

export function sideOf(detail: ResponseShapesErrorDetail | undefined): ComparisonSide | undefined {
  return detail?.side;
}
