import { err, ok, type Result } from "@/core/result/result";
import { containsSecretSeed, startsWithSecretPrefix } from "@/features/fee-payer-statement/lib/accounts";
import { extractRecords } from "@/features/fee-payer-statement/lib/records";
import type {
  FeePayerStatementErrorCode,
  ParsedStatementInput
} from "@/features/fee-payer-statement/types";

/**
 * Upper bound on pasted text, checked before JSON.parse so a mis-pasted dump
 * cannot lock the main thread.
 */
export const MAX_INPUT_LENGTH = 1_000_000;

/** Upper bound on a chosen file, checked against `File.size` before reading. */
export const MAX_FILE_BYTES = 2_000_000;

/** Upper bound on transaction records in one statement. */
export const MAX_RECORDS = 2_000;

const NUL = String.fromCharCode(0);

/**
 * Bounds and classifies pasted or loaded text.
 *
 * Secret keys are refused here so a seed never reaches the record parser or
 * hook state. The rejection carries no fragment of the value.
 */
export function parseFeePayerStatementInput(
  raw: string
): Result<ParsedStatementInput, FeePayerStatementErrorCode> {
  if (raw.length > MAX_INPUT_LENGTH) return err("input_too_large");

  const text = raw.trim();
  if (!text) return err("empty_input");
  if (text.includes(NUL)) return err("invalid_input");

  if (startsWithSecretPrefix(text) || containsSecretSeed(text)) return err("secret_key");

  let parsed: unknown;
  try {
    parsed = JSON.parse(text) as unknown;
  } catch {
    return err("invalid_json");
  }

  const records = extractRecords(parsed);
  if (!records.ok) return records;

  if (records.value.length > MAX_RECORDS) return err("input_too_large");

  return ok({ records: records.value });
}
