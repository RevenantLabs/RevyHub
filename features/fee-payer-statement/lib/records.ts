import { err, ok, type Result } from "@/core/result/result";
import {
  isPublicAccountId,
  isTransactionHash,
  normalizeHash,
  startsWithSecretPrefix
} from "@/features/fee-payer-statement/lib/accounts";
import { isMalformedStroops, parseStroops } from "@/features/fee-payer-statement/lib/stroops";
import { isMalformedTimestamp, toUtcDay } from "@/features/fee-payer-statement/lib/utc-day";
import type {
  FeePayerStatementErrorCode,
  NormalizedRecord,
  RecordIssueCode,
  RecordKind,
  ValidationIssue
} from "@/features/fee-payer-statement/types";

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function nestedHash(value: unknown, field: string): string | null {
  if (!isPlainObject(value)) return null;
  const hash = readString(value[field]);
  return hash;
}

/**
 * Accepts a Horizon collection, a `{ records }` wrapper, a bare array, or one
 * transaction object. Anything else is `invalid_shape`.
 */
export function extractRecords(
  parsed: unknown
): Result<unknown[], FeePayerStatementErrorCode> {
  if (Array.isArray(parsed)) return ok(parsed);

  if (!isPlainObject(parsed)) return err("invalid_shape");

  if (Array.isArray(parsed.records)) return ok(parsed.records);

  if (isPlainObject(parsed._embedded) && Array.isArray(parsed._embedded.records)) {
    return ok(parsed._embedded.records);
  }

  if (typeof parsed.hash === "string" || typeof parsed.id === "string") {
    return ok([parsed]);
  }

  return err("invalid_shape");
}

function pushIssue(
  issues: ValidationIssue[],
  row: number,
  field: string,
  code: RecordIssueCode
): void {
  issues.push({ row, field, code });
}

function classifyKind(record: Record<string, unknown>, hash: string): RecordKind {
  const innerHash = nestedHash(record.inner_transaction, "hash");
  const outerFromBump = nestedHash(record.fee_bump_transaction, "hash");

  if (outerFromBump) return "fee_bump_inner";
  if (innerHash && normalizeHash(innerHash) === hash) return "fee_bump_inner";
  if (innerHash || record.inner_transaction) return "fee_bump_outer";
  return "classic";
}

function outerIdentityOf(
  record: Record<string, unknown>,
  hash: string,
  kind: RecordKind
): string | null {
  if (kind === "classic") return hash;

  const outerFromBump = nestedHash(record.fee_bump_transaction, "hash");
  if (outerFromBump && isTransactionHash(outerFromBump)) return normalizeHash(outerFromBump);

  const innerHash = nestedHash(record.inner_transaction, "hash");
  if (kind === "fee_bump_outer") return hash;
  if (innerHash && normalizeHash(innerHash) !== hash) return hash;

  return null;
}

/**
 * Validates one Horizon-style record.
 *
 * Absent `fee_charged`, `created_at`, `successful` or a fee-bump payer is not
 * a validation failure: those rows stay in the statement as incomplete
 * evidence. Malformed values, secret keys and broken hashes fail the batch.
 */
export function normalizeRecord(
  value: unknown,
  row: number
): { record: NormalizedRecord | null; issues: ValidationIssue[] } {
  const issues: ValidationIssue[] = [];

  if (!isPlainObject(value)) {
    pushIssue(issues, row, "record", "not_object");
    return { record: null, issues };
  }

  const hashRaw = readString(value.hash) ?? readString(value.id);
  if (!hashRaw) {
    pushIssue(issues, row, "hash", "missing_hash");
  } else if (startsWithSecretPrefix(hashRaw)) {
    pushIssue(issues, row, "hash", "secret_key_field");
  } else if (!isTransactionHash(hashRaw)) {
    pushIssue(issues, row, "hash", "invalid_hash");
  }

  const sourceRaw = readString(value.source_account);
  if (sourceRaw) {
    if (startsWithSecretPrefix(sourceRaw)) {
      pushIssue(issues, row, "source_account", "secret_key_field");
    } else if (!isPublicAccountId(sourceRaw)) {
      pushIssue(issues, row, "source_account", "invalid_source_account");
    }
  }

  const feeAccountRaw = readString(value.fee_account);
  if (feeAccountRaw) {
    if (startsWithSecretPrefix(feeAccountRaw)) {
      pushIssue(issues, row, "fee_account", "secret_key_field");
    } else if (!isPublicAccountId(feeAccountRaw)) {
      pushIssue(issues, row, "fee_account", "invalid_fee_account");
    }
  }

  if (isMalformedStroops(value.fee_charged)) {
    pushIssue(issues, row, "fee_charged", "invalid_fee_charged");
  }

  if (isMalformedTimestamp(value.created_at)) {
    pushIssue(issues, row, "created_at", "invalid_created_at");
  }

  if (
    value.successful !== undefined &&
    value.successful !== null &&
    typeof value.successful !== "boolean"
  ) {
    pushIssue(issues, row, "successful", "invalid_successful");
  }

  const inner = value.inner_transaction;
  if (inner !== undefined && inner !== null && !isPlainObject(inner)) {
    pushIssue(issues, row, "inner_transaction", "not_object");
  } else if (isPlainObject(inner)) {
    const innerHash = readString(inner.hash);
    if (innerHash) {
      if (startsWithSecretPrefix(innerHash)) {
        pushIssue(issues, row, "inner_transaction.hash", "secret_key_field");
      } else if (!isTransactionHash(innerHash)) {
        pushIssue(issues, row, "inner_transaction.hash", "invalid_inner_hash");
      }
    }
    const innerSource = readString(inner.source_account);
    if (innerSource && startsWithSecretPrefix(innerSource)) {
      pushIssue(issues, row, "inner_transaction.source_account", "secret_key_field");
    }
    // Inner fee_charged is evidence of the wrapped bid, never a second charge.
    // A malformed inner amount is still rejected so it cannot be mistaken for
    // a stroop total later.
    if (isMalformedStroops(inner.fee_charged)) {
      pushIssue(issues, row, "inner_transaction.fee_charged", "invalid_fee_charged");
    }
  }

  const bump = value.fee_bump_transaction;
  if (bump !== undefined && bump !== null && !isPlainObject(bump)) {
    pushIssue(issues, row, "fee_bump_transaction", "not_object");
  } else if (isPlainObject(bump)) {
    const outerHash = readString(bump.hash);
    if (outerHash) {
      if (startsWithSecretPrefix(outerHash)) {
        pushIssue(issues, row, "fee_bump_transaction.hash", "secret_key_field");
      } else if (!isTransactionHash(outerHash)) {
        pushIssue(issues, row, "fee_bump_transaction.hash", "invalid_outer_hash");
      }
    }
  }

  if (typeof value.network === "string" && startsWithSecretPrefix(value.network)) {
    pushIssue(issues, row, "network", "secret_key_field");
  }

  if (issues.length || !hashRaw) return { record: null, issues };

  const hash = normalizeHash(hashRaw);
  const kind = classifyKind(value, hash);
  const createdAt = typeof value.created_at === "string" ? value.created_at.trim() : null;

  return {
    record: {
      row,
      hash,
      outerIdentity: outerIdentityOf(value, hash, kind),
      kind,
      sourceAccount: sourceRaw && isPublicAccountId(sourceRaw) ? sourceRaw.trim() : null,
      feeAccount: feeAccountRaw && isPublicAccountId(feeAccountRaw) ? feeAccountRaw.trim() : null,
      feeCharged: parseStroops(value.fee_charged),
      createdAt,
      utcDay: createdAt ? toUtcDay(createdAt) : null,
      successful: typeof value.successful === "boolean" ? value.successful : null,
      innerHash: (() => {
        const innerHash = nestedHash(value.inner_transaction, "hash");
        return innerHash && isTransactionHash(innerHash) ? normalizeHash(innerHash) : null;
      })(),
      network: typeof value.network === "string" ? value.network.trim() : null
    },
    issues
  };
}

export function normalizeRecords(values: unknown[]): {
  records: NormalizedRecord[];
  issues: ValidationIssue[];
} {
  const records: NormalizedRecord[] = [];
  const issues: ValidationIssue[] = [];

  values.forEach((value, index) => {
    const result = normalizeRecord(value, index + 1);
    issues.push(...result.issues);
    if (result.record) records.push(result.record);
  });

  return { records, issues };
}
