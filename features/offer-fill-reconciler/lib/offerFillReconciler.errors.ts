import type { OfferFillErrorCode } from "@/features/offer-fill-reconciler/types";

export class OfferEvidenceError extends Error {
  readonly code: OfferFillErrorCode;

  constructor(code: OfferFillErrorCode, message: string) {
    super(message);
    this.name = "OfferEvidenceError";
    this.code = code;
  }
}

export function mapOfferFillError(error: unknown): OfferFillErrorCode {
  if (error instanceof OfferEvidenceError) return error.code;
  if (error instanceof Error) {
    const msg = error.message.toLowerCase();
    if (msg.includes("limit") || msg.includes("too_large") || msg.includes("exceeds")) {
      return "too_large";
    }
    if (msg.includes("unsupported")) return "unsupported_variant";
    if (msg.includes("secret") || msg.includes("invalid")) return "invalid_input";
  }
  return "malformed_data";
}
