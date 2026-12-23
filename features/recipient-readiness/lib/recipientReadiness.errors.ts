import { err, ok, type Result } from "@/core/result/result";
import { MAX_FILE_BYTES } from "@/features/recipient-readiness/lib/limits";
import type { RecipientReadinessErrorCode } from "@/features/recipient-readiness/types";

/**
 * Maps the only I/O this offline tool performs: reading a local file.
 *
 * Size is checked against `File.size` before a byte is read. A rejected
 * `File.text()` becomes `invalid_input` rather than a thrown English error.
 */
export async function readReadinessFile(
  file: File
): Promise<Result<string, RecipientReadinessErrorCode>> {
  if (file.size === 0) return err("empty_input");
  if (file.size > MAX_FILE_BYTES) return err("input_too_large");

  try {
    return ok(await file.text());
  } catch {
    return err("invalid_input");
  }
}
