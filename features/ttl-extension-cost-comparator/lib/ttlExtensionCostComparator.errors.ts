import type { TtlComparatorErrorCode } from "@/features/ttl-extension-cost-comparator/types";

export class TtlComparatorError extends Error {
  readonly code: TtlComparatorErrorCode;

  constructor(code: TtlComparatorErrorCode, message: string) {
    super(message);
    this.name = "TtlComparatorError";
    this.code = code;
  }
}

export function mapTtlComparatorError(error: unknown): TtlComparatorErrorCode {
  if (error instanceof TtlComparatorError) return error.code;
  if (error instanceof Error) {
    const msg = error.message.toLowerCase();
    if (msg.includes("limit") || msg.includes("too_large") || msg.includes("exceeds")) {
      return "too_large";
    }
    if (msg.includes("unsupported") || msg.includes("extendfootprintttl")) {
      return "unsupported_variant";
    }
    if (msg.includes("secret")) return "invalid_input";
  }
  return "malformed_data";
}
