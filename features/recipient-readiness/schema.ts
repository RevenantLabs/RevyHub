import { err, type Result } from "@/core/result/result";
import { containsSecretSeed } from "@/features/recipient-readiness/lib/addresses";
import { MAX_INPUT_LENGTH } from "@/features/recipient-readiness/lib/limits";
import { parseDocument } from "@/features/recipient-readiness/lib/parse-document";
import type {
  ReadinessDocument,
  RecipientReadinessErrorCode,
  ValidationIssue
} from "@/features/recipient-readiness/types";

export {
  MAX_FILE_BYTES,
  MAX_INPUT_LENGTH,
  MAX_PAYMENTS,
  MAX_SNAPSHOTS,
  MAX_TRUSTLINES_PER_SNAPSHOT
} from "@/features/recipient-readiness/lib/limits";

const NUL = String.fromCharCode(0);

/**
 * Bounds and scans raw input, then parses the readiness document.
 *
 * Secret seeds are rejected after the size bound and before JSON.parse, and
 * they are never copied into the returned issues.
 */
export function parseRecipientReadinessInput(
  raw: string
): Result<ReadinessDocument, RecipientReadinessErrorCode, ValidationIssue[]> {
  if (raw.length > MAX_INPUT_LENGTH) {
    return err("input_too_large", [
      { code: "input_too_large", field: "document" }
    ]);
  }

  const text = raw.trim();
  if (!text) {
    return err("empty_input", [{ code: "empty_input", field: "document" }]);
  }

  if (text.includes(NUL)) {
    return err("invalid_input", [{ code: "invalid_input", field: "document" }]);
  }

  if (containsSecretSeed(text) || /^\s*S/.test(text)) {
    return err("secret_key", [{ code: "secret_key", field: "document" }]);
  }

  return parseDocument(text);
}
