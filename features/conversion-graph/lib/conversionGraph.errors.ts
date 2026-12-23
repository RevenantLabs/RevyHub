import type { ConversionGraphErrorCode } from "@/features/conversion-graph/types";

/** Maps an unexpected throw onto this tool's codes without echoing input. */
export function toConversionGraphErrorCode(): ConversionGraphErrorCode {
  return "request_failed";
}

export function unexpectedFailure(): ConversionGraphErrorCode {
  return "request_failed";
}
