import { err, ok, type Result } from "@/core/result/result";
import type { StorageTrendsErrorCode, StorageTrendsErrorDetail } from "@/features/storage-trends/types";

/** Pasted text is bounded before JSON.parse so a file cannot lock the main thread. */
export const MAX_INPUT_CHARS = 524_288;
export const MAX_SNAPSHOTS = 32;
export const MAX_PAGES_PER_SNAPSHOT = 64;
export const MAX_ENTRIES_PER_PAGE = 256;
export const MAX_TOTAL_ENTRIES = 2_048;
export const MAX_XDR_CHARS = 65_536;
export const MAX_FILE_BYTES = 524_288;
export const MAX_FILE_NAME_LENGTH = 120;

/** StrKey shape of an ed25519 secret seed, matched on the `S` prefix alone. */
const SECRET_SEED = /S[A-Z2-7]{55}/;
const UINT_DECIMAL = /^(0|[1-9][0-9]*)$/;

export type BoundResult<T> = Result<T, StorageTrendsErrorCode, StorageTrendsErrorDetail>;

export function fail(
  code: StorageTrendsErrorCode,
  path: string
): BoundResult<never> {
  return err(code, { path });
}

/** True when the first non-whitespace character is `S` — a secret seed is refused on prefix alone. */
export function startsWithSecretPrefix(raw: string): boolean {
  const trimmed = raw.trimStart();
  return trimmed.length > 0 && (trimmed[0] === "S" || trimmed[0] === "s");
}

/** True when a secret seed appears anywhere in bounded text. */
export function containsSecretSeed(raw: string): boolean {
  return SECRET_SEED.test(raw);
}

/**
 * Parses an exact unsigned decimal integer. JSON numbers are accepted only
 * when they are safe integers, then immediately stored as strings.
 */
export function parseExactUint(
  value: unknown,
  path: string,
  maxDigits = 20
): BoundResult<string> {
  if (typeof value === "number") {
    if (!Number.isInteger(value) || !Number.isSafeInteger(value) || value < 0) {
      return fail("invalid_ledger", path);
    }
    return ok(String(value));
  }
  if (typeof value !== "string") return fail("invalid_format", path);
  const trimmed = value.trim();
  if (!UINT_DECIMAL.test(trimmed) || trimmed.length > maxDigits) {
    return fail("invalid_ledger", path);
  }
  return ok(trimmed);
}

export function compareUint(a: string, b: string): number {
  const left = BigInt(a);
  const right = BigInt(b);
  if (left < right) return -1;
  if (left > right) return 1;
  return 0;
}

export function addUint(a: string, b: string): string {
  return (BigInt(a) + BigInt(b)).toString();
}

export function subUint(a: string, b: string): string {
  return (BigInt(a) - BigInt(b)).toString();
}

export function mulUint(a: string, b: string): string {
  return (BigInt(a) * BigInt(b)).toString();
}

/** uint32 ledger sequences used by Stellar. */
export const MAX_LEDGER_SEQ = "4294967295";

export function isLedgerSeq(value: string): boolean {
  return compareUint(value, "0") >= 0 && compareUint(value, MAX_LEDGER_SEQ) <= 0;
}

export function displayFileName(name: string): string {
  const cleaned = name.replace(/[\u0000-\u001f\u007f]/g, "").trim();
  if (!cleaned || startsWithSecretPrefix(cleaned) || containsSecretSeed(cleaned)) {
    return "export.json";
  }
  return cleaned.length > MAX_FILE_NAME_LENGTH
    ? `${cleaned.slice(0, MAX_FILE_NAME_LENGTH)}…`
    : cleaned;
}
