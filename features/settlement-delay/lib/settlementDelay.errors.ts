import { err, ok, type Result } from "@/core/result/result";
import { MAX_FILE_BYTES } from "@/features/settlement-delay/lib/limits";
import type { SettlementDelayErrorCode } from "@/features/settlement-delay/types";

/**
 * Maps this tool's one I/O boundary onto its own error codes.
 *
 * The tool makes no network requests, so the only thing that can fail outside
 * pure logic is reading a local file.
 */
export async function readJsonFile(file: File): Promise<Result<string, SettlementDelayErrorCode>> {
  if (file.size === 0) return err("empty_input");
  if (file.size > MAX_FILE_BYTES) return err("input_too_large");

  try {
    return ok(await file.text());
  } catch {
    return err("file_read_failed");
  }
}
