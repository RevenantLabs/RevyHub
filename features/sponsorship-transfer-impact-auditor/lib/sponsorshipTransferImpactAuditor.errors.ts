import type { SponsorshipAuditErrorCode } from "@/features/sponsorship-transfer-impact-auditor/types";

export class SponsorshipDecodeError extends Error {
  readonly code: SponsorshipAuditErrorCode;

  constructor(code: SponsorshipAuditErrorCode, message: string) {
    super(message);
    this.name = "SponsorshipDecodeError";
    this.code = code;
  }
}

export function mapSponsorshipAuditError(
  error: unknown,
): SponsorshipAuditErrorCode {
  if (error instanceof SponsorshipDecodeError) {
    return error.code;
  }
  if (error instanceof Error) {
    const msg = error.message.toLowerCase();
    if (msg.includes("exceeds") || msg.includes("limit") || msg.includes("too large")) {
      return "too_large";
    }
    if (msg.includes("unsupported")) {
      return "unsupported_variant";
    }
    if (msg.includes("secret") || msg.includes("base reserve")) {
      return "invalid_input";
    }
  }
  return "malformed_data";
}
