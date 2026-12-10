import type { CollisionAuditErrorCode } from "@/features/soroban-storage-key-collision-auditor/types";

export class KeyCollisionError extends Error {
  readonly code: CollisionAuditErrorCode;

  constructor(code: CollisionAuditErrorCode, message: string) {
    super(message);
    this.name = "KeyCollisionError";
    this.code = code;
  }
}

export function mapKeyCollisionError(error: unknown): CollisionAuditErrorCode {
  if (error instanceof KeyCollisionError) return error.code;
  if (error instanceof Error) {
    const msg = error.message.toLowerCase();
    if (msg.includes("limit") || msg.includes("100") || msg.includes("too_large")) {
      return "too_large";
    }
    if (msg.includes("unsupported")) return "unsupported_variant";
    if (msg.includes("secret")) return "invalid_input";
  }
  return "malformed_data";
}
