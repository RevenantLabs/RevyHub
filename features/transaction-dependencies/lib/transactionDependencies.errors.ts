import { err, ok, type Result } from "@/core/result/result";
import { MAX_FILE_BYTES } from "@/features/transaction-dependencies/lib/limits";
import type { TransactionDependenciesErrorCode } from "@/features/transaction-dependencies/types";

/**
 * Maps this tool's one I/O boundary onto its own error codes.
 *
 * The tool makes no network requests. The only failure outside pure logic is
 * reading a local file, and `File.size` is checked before any byte is read.
 */
export async function readDraftFile(
  file: File
): Promise<Result<string, TransactionDependenciesErrorCode>> {
  if (file.size === 0) return err("empty_input");
  if (file.size > MAX_FILE_BYTES) return err("input_too_large");

  try {
    return ok(await file.text());
  } catch {
    return err("invalid_input");
  }
}
