import { err, type Result } from "@/core/result/result";
import { parseExportDocument } from "@/features/metadata-history/lib/export-document";
import { MAX_INPUT_CHARS } from "@/features/metadata-history/lib/input-limits";
import { containsSecretSeed } from "@/features/metadata-history/lib/secret-scan";
import { issue } from "@/features/metadata-history/lib/validation-refs";
import type {
  MetadataHistoryErrorCode,
  MetadataHistoryErrorDetail,
  MetadataHistoryInput
} from "@/features/metadata-history/types";

/**
 * Bounds the paste, rejects secret seeds, then parses the JSON envelope.
 *
 * Issuer checksum validation happens after this step so a seed is refused
 * on the `S` prefix without being copied into the validated request.
 */
export function parseMetadataHistoryInput(
  raw: string
): Result<MetadataHistoryInput, MetadataHistoryErrorCode, MetadataHistoryErrorDetail> {
  if (raw.length > MAX_INPUT_CHARS) {
    return err("input_too_large", { issues: [issue("input_too_large", "$")] });
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    return err("empty_input", { issues: [issue("empty_input", "$")] });
  }

  if (containsSecretSeed(raw)) {
    return err("secret_rejected", { issues: [issue("secret_rejected", "$")] });
  }

  return parseExportDocument(trimmed);
}
