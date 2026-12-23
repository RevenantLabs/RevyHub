import { err, ok, type Result } from "@/core/result/result";
import { MAX_FIELD_CHARS } from "@/features/return-value-diff/lib/limits";

export { MAX_FIELD_CHARS };
import type {
  BoundedCaptureText,
  CaptureSide,
  RawReturnValueInput,
  ReturnValueDiffErrorCode,
  ReturnValueDiffErrorDetail
} from "@/features/return-value-diff/types";

/** StrKey shape of an ed25519 secret seed, matched on the `S` prefix alone. */
const SECRET_SEED = /S[A-Z2-7]{55}/;

type SchemaResult = Result<
  BoundedCaptureText,
  ReturnValueDiffErrorCode,
  ReturnValueDiffErrorDetail
>;

function fail(
  code: ReturnValueDiffErrorCode,
  field: CaptureSide,
  extra?: Omit<ReturnValueDiffErrorDetail, "field">
): SchemaResult {
  return err(code, { field, ...extra });
}

/**
 * True when the paste holds a secret seed.
 *
 * Checked on the raw text before length, emptiness of the other field, or
 * JSON parsing, and the seed is never copied into the result.
 */
export function containsSecretSeed(raw: string): boolean {
  return SECRET_SEED.test(raw);
}

function boundField(raw: string, field: CaptureSide): SchemaResult | null {
  if (containsSecretSeed(raw)) return fail("secret_key", field);
  if (raw.length > MAX_FIELD_CHARS) return fail("too_large", field);
  return null;
}

/**
 * Bounds both pastes and refuses secret seeds before any parse.
 *
 * JSON is not parsed here: a later step can tell malformed JSON apart from a
 * well-formed document that is not a simulation capture.
 */
export function parseReturnValueInput(raw: RawReturnValueInput): SchemaResult {
  const beforeProblem = boundField(raw.before, "before");
  if (beforeProblem) return beforeProblem;
  const afterProblem = boundField(raw.after, "after");
  if (afterProblem) return afterProblem;

  const before = raw.before.trim();
  const after = raw.after.trim();
  if (!before) return fail("empty_input", "before");
  if (!after) return fail("empty_input", "after");

  return ok({ before, after });
}
