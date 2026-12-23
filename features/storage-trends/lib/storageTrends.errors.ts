import { err, ok, type Result } from "@/core/result/result";
import type {
  StorageTrendsErrorCode,
  StorageTrendsErrorDetail
} from "@/features/storage-trends/types";

/**
 * This tool is offline. The only "transport" is the browser file reader; a
 * failure there is `read_failed`. Thrown parse errors are mapped to
 * `invalid_json` so expected failures never surface as exceptions.
 */
export function toStorageTrendsErrorCode(error: unknown): StorageTrendsErrorCode {
  if (error instanceof SyntaxError) return "invalid_json";
  return "read_failed";
}

export async function readExportFile(
  file: File
): Promise<Result<string, StorageTrendsErrorCode, StorageTrendsErrorDetail>> {
  try {
    const text = await file.text();
    return ok(text);
  } catch {
    return err("read_failed", { path: "file" });
  }
}

const INPUT_CODES: readonly StorageTrendsErrorCode[] = [
  "empty_input",
  "secret_rejected",
  "input_too_large",
  "read_failed"
];

export function isInputProblem(code: StorageTrendsErrorCode): boolean {
  return INPUT_CODES.includes(code);
}
