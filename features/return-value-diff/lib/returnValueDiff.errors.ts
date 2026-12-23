import type {
  CaptureSide,
  ReturnValueDiffErrorCode,
  ReturnValueDiffErrorDetail
} from "@/features/return-value-diff/types";

/**
 * Maps an unexpected throw onto this tool's codes.
 *
 * Decoding is local, so a throw is treated as an unreadable ScVal rather than
 * a transport failure. The original message is never copied into the result.
 */
export function toReturnValueDiffError(
  _error: unknown,
  field: CaptureSide
): { code: ReturnValueDiffErrorCode; detail: ReturnValueDiffErrorDetail } {
  return { code: "invalid_scval", detail: { field, path: "retval" } };
}

export function isSecretCode(code: ReturnValueDiffErrorCode): boolean {
  return code === "secret_key";
}
