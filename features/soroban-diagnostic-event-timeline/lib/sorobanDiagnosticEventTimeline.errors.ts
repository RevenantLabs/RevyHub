import type { DiagnosticTimelineErrorCode } from "@/features/soroban-diagnostic-event-timeline/types";

export class DiagnosticDecodeError extends Error {
  readonly code: DiagnosticTimelineErrorCode;

  constructor(code: DiagnosticTimelineErrorCode, message: string) {
    super(message);
    this.name = "DiagnosticDecodeError";
    this.code = code;
  }
}

export function mapDiagnosticTimelineError(
  error: unknown,
): DiagnosticTimelineErrorCode {
  if (error instanceof DiagnosticDecodeError) return error.code;
  if (error instanceof Error) {
    const msg = error.message.toLowerCase();
    if (msg.includes("limit") || msg.includes("too large") || msg.includes("exceeds")) {
      return "too_large";
    }
    if (msg.includes("unsupported")) return "unsupported_variant";
    if (msg.includes("secret") || msg.includes("depth")) return "invalid_input";
  }
  return "malformed_data";
}
