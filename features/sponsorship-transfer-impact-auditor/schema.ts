import { err, ok, type Result } from "@/core/result/result";
import type {
  RawSponsorshipAuditInput,
  SponsorshipAuditErrorCode,
  ValidatedSponsorshipAuditInput,
} from "@/features/sponsorship-transfer-impact-auditor/types";

export const MAX_SNAPSHOT_TEXT_LENGTH = 131_072;
export const MAX_ENTRIES_PER_SNAPSHOT = 200;

/** StrKey pattern for Ed25519 secret seeds rejected before any decoding. */
const SECRET_SEED_PATTERN = /\bS[A-Z2-7]{55}\b/;
const DECIMAL_AMOUNT_PATTERN = /^\d+(?:\.\d{1,7})?$/;

export function containsSecretSeed(text: string): boolean {
  return SECRET_SEED_PATTERN.test(text);
}

/** Convert an XLM decimal string (max 7 decimal places) into exact stroops as decimal string. */
export function parseXlmToStroopsString(raw: string): string | null {
  const trimmed = raw.trim();
  if (!DECIMAL_AMOUNT_PATTERN.test(trimmed)) return null;
  const [wholePart, fracPart = ""] = trimmed.split(".");
  const paddedFrac = fracPart.padEnd(7, "0");
  const stroops = BigInt(wholePart) * BigInt(10_000_000) + BigInt(paddedFrac);
  if (stroops <= BigInt(0)) return null;
  return stroops.toString();
}

export function parseSponsorshipAuditInput(
  raw: RawSponsorshipAuditInput,
): Result<ValidatedSponsorshipAuditInput, SponsorshipAuditErrorCode> {
  const beforeSnapshotRaw = raw.beforeSnapshot.trim();
  const afterSnapshotRaw = raw.afterSnapshot.trim();
  const baseReserveXlm = raw.baseReserveXlm.trim();

  if (!beforeSnapshotRaw || !afterSnapshotRaw || !baseReserveXlm) {
    return err("empty_input");
  }

  if (
    containsSecretSeed(beforeSnapshotRaw) ||
    containsSecretSeed(afterSnapshotRaw) ||
    containsSecretSeed(baseReserveXlm)
  ) {
    return err("invalid_input");
  }

  if (
    beforeSnapshotRaw.length > MAX_SNAPSHOT_TEXT_LENGTH ||
    afterSnapshotRaw.length > MAX_SNAPSHOT_TEXT_LENGTH
  ) {
    return err("too_large");
  }

  const baseReserveStroops = parseXlmToStroopsString(baseReserveXlm);
  if (!baseReserveStroops) {
    return err("invalid_input");
  }

  return ok({
    beforeSnapshotRaw,
    afterSnapshotRaw,
    baseReserveXlm,
    baseReserveStroops,
  });
}
