import { err, ok, type Result } from "@/core/result/result";
import { MAX_FILE_BYTES } from "@/features/deployment-inventory/schema";
import type { InventoryErrorCode, InventoryErrorDetail } from "@/features/deployment-inventory/types";

/**
 * Reads a local file into text. This slice makes no request; a failed read is
 * `read_failed`, and a file over the byte bound is `too_large` before any read.
 */
export async function readInventoryFile(
  file: File
): Promise<Result<string, InventoryErrorCode, InventoryErrorDetail>> {
  if (file.size === 0) return err("empty_input");
  if (file.size > MAX_FILE_BYTES) return err("too_large");
  try {
    return ok(await file.text());
  } catch {
    return err("read_failed");
  }
}

const INPUT_CODES: readonly InventoryErrorCode[] = [
  "empty_input",
  "too_large",
  "secret_key_rejected",
  "invalid_json",
  "read_failed"
];

export function isInputProblem(code: InventoryErrorCode): boolean {
  return INPUT_CODES.includes(code);
}
