import { err, ok, type Result } from "@/core/result/result";
import {
  MAX_FILE_BYTES,
  MAX_INPUT_CHARS,
  containsSecretSeed,
  startsWithSecretPrefix
} from "@/features/storage-trends/lib/bounds";
import type {
  StorageTrendsErrorCode,
  StorageTrendsErrorDetail,
  StorageTrendsInput
} from "@/features/storage-trends/types";

export { MAX_FILE_BYTES, MAX_INPUT_CHARS } from "@/features/storage-trends/lib/bounds";

type SchemaResult = Result<StorageTrendsInput, StorageTrendsErrorCode, StorageTrendsErrorDetail>;

/**
 * Bounds and secret checks run on the raw text before any JSON parse.
 *
 * A secret seed is refused on the `S` prefix (or when a seed is embedded in a
 * JSON document) and is never copied into the result.
 */
export function parseStorageTrendsInput(raw: string): SchemaResult {
  if (raw.length > MAX_INPUT_CHARS) {
    return err("input_too_large", { path: "input" });
  }

  if (startsWithSecretPrefix(raw)) {
    return err("secret_rejected", { path: "input" });
  }

  const text = raw.trim();
  if (!text) return err("empty_input", { path: "input" });

  if (containsSecretSeed(text) || startsWithSecretPrefix(text)) {
    return err("secret_rejected", { path: "input" });
  }

  return ok({ text });
}

/** Size of a local file is checked before it is read. */
export function validateExportFile(
  file: File | null
): Result<{ file: File }, StorageTrendsErrorCode, StorageTrendsErrorDetail> {
  if (!file) return err("empty_input", { path: "file" });
  if (file.size === 0) return err("empty_input", { path: "file" });
  if (file.size > MAX_FILE_BYTES) return err("input_too_large", { path: "file" });
  return ok({ file });
}
