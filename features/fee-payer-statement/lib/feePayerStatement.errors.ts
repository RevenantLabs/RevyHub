import { err, ok, type Result } from "@/core/result/result";
import { MAX_FILE_BYTES } from "@/features/fee-payer-statement/schema";
import type { FeePayerStatementErrorCode } from "@/features/fee-payer-statement/types";

/**
 * Maps the only I/O boundary this offline tool has: reading a local file.
 *
 * Size is checked before `File.text()` so an oversized drop never enters
 * memory. A revoked or unreadable handle becomes `file_read_failed`.
 */
export async function readStatementFile(
  file: File
): Promise<Result<string, FeePayerStatementErrorCode>> {
  if (file.size === 0) return err("empty_input");
  if (file.size > MAX_FILE_BYTES) return err("input_too_large");

  try {
    return ok(await file.text());
  } catch {
    return err("file_read_failed");
  }
}
