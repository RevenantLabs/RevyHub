import type { MetadataHistoryErrorCode } from "@/features/metadata-history/types";

/** Maps unexpected local failures onto this tool's own error codes. */
export function toMetadataHistoryErrorCode(error: unknown): MetadataHistoryErrorCode {
  void error;
  return "request_failed";
}
