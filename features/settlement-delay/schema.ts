import { StrKey } from "@stellar/stellar-sdk";
import { err, ok, type Result } from "@/core/result/result";
import { isSupportedNetwork, isTransactionHash } from "@/features/settlement-delay/lib/identity";
import {
  MAX_CONFIRMATIONS,
  MAX_INPUT_LENGTH,
  MAX_SUBMISSIONS
} from "@/features/settlement-delay/lib/limits";
import { looksLikeSecretKey, rawContainsSecretKey } from "@/features/settlement-delay/lib/secret-guard";
import { parseTimestampMs } from "@/features/settlement-delay/lib/timestamps";
import type {
  ConfirmationRecord,
  ParsedRecords,
  RecordCollection,
  RecordIssueCode,
  SettlementDelayErrorCode,
  SubmissionRecord,
  ValidationIssue
} from "@/features/settlement-delay/types";

export {
  MAX_CONFIRMATIONS,
  MAX_FILE_BYTES,
  MAX_INPUT_LENGTH,
  MAX_SUBMISSIONS
} from "@/features/settlement-delay/lib/limits";

const NUL = String.fromCharCode(0);

const SUBMISSION_FIELDS = ["network", "hash", "submittedAt", "assetIssuer"] as const;
const CONFIRMATION_FIELDS = [
  "network",
  "hash",
  "confirmedAt",
  "ledger",
  "assetIssuer"
] as const;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function issue(
  collection: ValidationIssue["collection"],
  index: number | null,
  field: string,
  code: RecordIssueCode
): ValidationIssue {
  return { collection, index, field, code };
}

function readRequiredString(
  record: Record<string, unknown>,
  field: string,
  collection: RecordCollection,
  index: number,
  issues: ValidationIssue[]
): string | null {
  if (!(field in record) || record[field] === null || record[field] === undefined) {
    issues.push(issue(collection, index, field, "missing_field"));
    return null;
  }

  if (typeof record[field] !== "string") {
    issues.push(issue(collection, index, field, "unexpected_type"));
    return null;
  }

  const value = record[field].trim();
  if (!value) {
    issues.push(issue(collection, index, field, "missing_field"));
    return null;
  }

  if (looksLikeSecretKey(value)) {
    issues.push(issue(collection, index, field, "secret_key_field"));
    return null;
  }

  return value;
}

function readOptionalString(
  record: Record<string, unknown>,
  field: string,
  collection: RecordCollection,
  index: number,
  issues: ValidationIssue[]
): string | null | undefined {
  if (!(field in record) || record[field] === null || record[field] === undefined) {
    return null;
  }

  if (typeof record[field] !== "string") {
    issues.push(issue(collection, index, field, "unexpected_type"));
    return undefined;
  }

  const value = record[field].trim();
  if (!value) return null;

  if (looksLikeSecretKey(value)) {
    issues.push(issue(collection, index, field, "secret_key_field"));
    return undefined;
  }

  return value;
}

function validateIssuer(
  issuer: string | null,
  collection: RecordCollection,
  index: number,
  issues: ValidationIssue[]
): string | null {
  if (issuer === null) return null;
  if (!StrKey.isValidEd25519PublicKey(issuer)) {
    issues.push(issue(collection, index, "assetIssuer", "invalid_asset_issuer"));
    return null;
  }
  return issuer;
}

function validateNetwork(
  network: string | null,
  collection: RecordCollection,
  index: number,
  issues: ValidationIssue[]
): string | null {
  if (network === null) return null;
  if (!isSupportedNetwork(network)) {
    issues.push(issue(collection, index, "network", "invalid_network"));
    return null;
  }
  return network;
}

function validateHash(
  hash: string | null,
  collection: RecordCollection,
  index: number,
  issues: ValidationIssue[]
): string | null {
  if (hash === null) return null;
  if (!isTransactionHash(hash)) {
    issues.push(issue(collection, index, "hash", "invalid_hash"));
    return null;
  }
  return hash;
}

function parseSubmission(
  raw: unknown,
  index: number,
  issues: ValidationIssue[]
): SubmissionRecord | null {
  if (!isPlainObject(raw)) {
    issues.push(issue("submissions", index, "record", "not_an_object"));
    return null;
  }

  for (const key of Object.keys(raw)) {
    if (!(SUBMISSION_FIELDS as readonly string[]).includes(key) && looksLikeSecretKey(String(raw[key] ?? ""))) {
      issues.push(issue("submissions", index, key, "secret_key_field"));
    }
  }

  const network = validateNetwork(
    readRequiredString(raw, "network", "submissions", index, issues),
    "submissions",
    index,
    issues
  );
  const hash = validateHash(
    readRequiredString(raw, "hash", "submissions", index, issues),
    "submissions",
    index,
    issues
  );
  const submittedAt = readRequiredString(raw, "submittedAt", "submissions", index, issues);
  const issuerRaw = readOptionalString(raw, "assetIssuer", "submissions", index, issues);

  let submittedAtMs: string | null = null;
  if (submittedAt !== null) {
    const parsed = parseTimestampMs(submittedAt);
    if (!parsed.ok) {
      issues.push(issue("submissions", index, "submittedAt", "invalid_timestamp"));
    } else {
      submittedAtMs = parsed.value;
    }
  }

  const assetIssuer =
    issuerRaw === undefined ? null : validateIssuer(issuerRaw, "submissions", index, issues);

  if (!network || !hash || !submittedAt || !submittedAtMs) return null;

  return {
    collection: "submissions",
    index,
    network,
    hash,
    submittedAt,
    submittedAtMs,
    assetIssuer
  };
}

function parseConfirmation(
  raw: unknown,
  index: number,
  issues: ValidationIssue[]
): ConfirmationRecord | null {
  if (!isPlainObject(raw)) {
    issues.push(issue("confirmations", index, "record", "not_an_object"));
    return null;
  }

  for (const key of Object.keys(raw)) {
    if (
      !(CONFIRMATION_FIELDS as readonly string[]).includes(key) &&
      looksLikeSecretKey(String(raw[key] ?? ""))
    ) {
      issues.push(issue("confirmations", index, key, "secret_key_field"));
    }
  }

  const network = validateNetwork(
    readRequiredString(raw, "network", "confirmations", index, issues),
    "confirmations",
    index,
    issues
  );
  const hash = validateHash(
    readRequiredString(raw, "hash", "confirmations", index, issues),
    "confirmations",
    index,
    issues
  );
  const confirmedAt = readRequiredString(raw, "confirmedAt", "confirmations", index, issues);
  const ledgerRaw = readOptionalString(raw, "ledger", "confirmations", index, issues);
  const issuerRaw = readOptionalString(raw, "assetIssuer", "confirmations", index, issues);

  let confirmedAtMs: string | null = null;
  if (confirmedAt !== null) {
    const parsed = parseTimestampMs(confirmedAt);
    if (!parsed.ok) {
      issues.push(issue("confirmations", index, "confirmedAt", "invalid_timestamp"));
    } else {
      confirmedAtMs = parsed.value;
    }
  }

  let ledger: string | null = null;
  if (ledgerRaw === undefined) {
    ledger = null;
  } else if (ledgerRaw !== null) {
    if (!/^(?:0|[1-9]\d*)$/.test(ledgerRaw)) {
      issues.push(issue("confirmations", index, "ledger", "invalid_ledger"));
    } else {
      ledger = ledgerRaw;
    }
  }

  const assetIssuer =
    issuerRaw === undefined ? null : validateIssuer(issuerRaw, "confirmations", index, issues);

  if (!network || !hash || !confirmedAt || !confirmedAtMs) return null;

  return {
    collection: "confirmations",
    index,
    network,
    hash,
    confirmedAt,
    confirmedAtMs,
    ledger,
    assetIssuer
  };
}

/**
 * Validates pasted or loaded text before it reaches the join.
 *
 * Size is checked first so an oversized paste never reaches `JSON.parse`.
 * Secret keys are rejected on the raw text and again on every string field,
 * and the rejected value is never copied into the result.
 */
export function parseSettlementDelayInput(
  raw: string
): Result<ParsedRecords, SettlementDelayErrorCode, ValidationIssue[]> {
  const json = raw.trim();

  if (!json) return err("empty_input");
  if (json.length > MAX_INPUT_LENGTH) return err("input_too_large");
  if (json.includes(NUL)) return err("invalid_input");
  if (rawContainsSecretKey(json)) return err("secret_key_rejected");

  let parsed: unknown;
  try {
    parsed = JSON.parse(json) as unknown;
  } catch {
    return err("invalid_json");
  }

  if (!isPlainObject(parsed)) {
    return err("invalid_shape", [issue("root", null, "document", "not_an_object")]);
  }

  if (!Array.isArray(parsed.submissions)) {
    return err("invalid_shape", [issue("root", null, "submissions", "missing_field")]);
  }
  if (!Array.isArray(parsed.confirmations)) {
    return err("invalid_shape", [issue("root", null, "confirmations", "missing_field")]);
  }

  if (
    parsed.submissions.length > MAX_SUBMISSIONS ||
    parsed.confirmations.length > MAX_CONFIRMATIONS
  ) {
    return err("too_many_records");
  }

  const issues: ValidationIssue[] = [];
  const submissions: SubmissionRecord[] = [];
  const confirmations: ConfirmationRecord[] = [];

  parsed.submissions.forEach((row, offset) => {
    const record = parseSubmission(row, offset + 1, issues);
    if (record) submissions.push(record);
  });

  parsed.confirmations.forEach((row, offset) => {
    const record = parseConfirmation(row, offset + 1, issues);
    if (record) confirmations.push(record);
  });

  if (issues.length) {
    if (issues.some((item) => item.code === "secret_key_field")) {
      return err("secret_key_rejected");
    }
    return err("invalid_records", issues);
  }

  return ok({ submissions, confirmations });
}
