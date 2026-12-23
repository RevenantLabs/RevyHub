import { err, ok, type Result } from "@/core/result/result";
import { containsSecretMaterial, valueStartsWithSecret } from "@/features/payout-duplicates/lib/secret-guard";
import type {
  BatchRole,
  PayoutDuplicatesErrorCode,
  RawPayoutBatch,
  RawPayoutDocument,
  RawPayoutRow,
  ReviewFailure,
  ValidationIssue
} from "@/features/payout-duplicates/types";

export const MAX_DOCUMENT_LENGTH = 80_000;
export const MAX_ROWS_PER_BATCH = 400;
export const MAX_BATCH_ID_LENGTH = 64;

function failure(
  code: PayoutDuplicatesErrorCode,
  issues: ValidationIssue[]
): Result<RawPayoutDocument, PayoutDuplicatesErrorCode, ReviewFailure> {
  return err(code, { code, issues });
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function readField(record: Record<string, unknown>, ...keys: string[]): unknown {
  for (const key of keys) {
    if (key in record) return record[key];
  }
  return undefined;
}

function scanSecrets(value: unknown): boolean {
  if (valueStartsWithSecret(value)) return true;
  if (Array.isArray(value)) return value.some(scanSecrets);
  if (value && typeof value === "object") {
    return Object.values(value as Record<string, unknown>).some(scanSecrets);
  }
  return false;
}

function readString(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return null;
}

function parseRow(
  raw: unknown,
  batchPath: string,
  index: number,
  issues: ValidationIssue[]
): RawPayoutRow | null {
  const path = `${batchPath}.rows[${index}]`;
  const record = asRecord(raw);
  if (!record) {
    issues.push({ path, code: "invalid_row" });
    return null;
  }

  const destination = readString(readField(record, "destination", "dest"));
  const amount = readString(readField(record, "amount"));
  const assetCode = readString(readField(record, "assetCode", "asset_code", "asset")) ?? "XLM";
  const issuerRaw = readField(record, "issuer", "assetIssuer", "asset_issuer");
  const memoType = readString(readField(record, "memoType", "memo_type")) ?? "";
  const network = readString(readField(record, "network"));
  const reference = readString(readField(record, "reference", "ref"));
  const rowValue = readField(record, "row", "rowRef", "row_ref", "id");
  const rowRef = readString(rowValue) ?? String(index + 1);

  if (destination === null) issues.push({ path: `${path}.destination`, code: "invalid_destination" });
  if (amount === null) issues.push({ path: `${path}.amount`, code: "invalid_amount" });
  if (destination === null || amount === null) return null;

  return {
    path,
    index,
    rowRef,
    reference,
    destination,
    amount,
    assetCode,
    issuer: issuerRaw === undefined || issuerRaw === null ? null : readString(issuerRaw),
    memoType,
    network
  };
}

function parseBatch(
  raw: unknown,
  role: BatchRole,
  issues: ValidationIssue[]
): RawPayoutBatch | "empty" | null {
  const path = role;
  if (raw === undefined) {
    issues.push({
      path,
      code: role === "earlier" ? "missing_earlier_batch" : "missing_next_batch"
    });
    return null;
  }

  let id: string = role;
  let rowsRaw: unknown = raw;

  if (Array.isArray(raw)) {
    rowsRaw = raw;
  } else {
    const record = asRecord(raw);
    if (!record) {
      issues.push({ path, code: "invalid_document" });
      return null;
    }
    const idValue = readString(readField(record, "id", "batchId", "batch_id"));
    if (idValue !== null) {
      if (!idValue.trim() || idValue.trim().length > MAX_BATCH_ID_LENGTH) {
        issues.push({ path: `${path}.id`, code: "invalid_batch_id" });
      } else {
        id = idValue.trim();
      }
    }
    rowsRaw = readField(record, "rows", "payments");
  }

  if (rowsRaw === undefined || rowsRaw === null) {
    issues.push({ path: `${path}.rows`, code: "incomplete_evidence" });
    return null;
  }
  if (!Array.isArray(rowsRaw)) {
    issues.push({ path: `${path}.rows`, code: "invalid_document" });
    return null;
  }
  if (rowsRaw.length > MAX_ROWS_PER_BATCH) {
    issues.push({ path: `${path}.rows`, code: "too_many_rows" });
    return null;
  }
  if (rowsRaw.length === 0) return "empty";

  const rows: RawPayoutRow[] = [];
  for (let index = 0; index < rowsRaw.length; index += 1) {
    const row = parseRow(rowsRaw[index], path, index, issues);
    if (row) rows.push(row);
  }

  return { role, id, path, rows };
}

/** Parse pasted JSON into a bounded document without throwing. */
export function parsePayoutDuplicatesInput(
  raw: string
): Result<RawPayoutDocument, PayoutDuplicatesErrorCode, ReviewFailure> {
  if (raw.length > MAX_DOCUMENT_LENGTH) {
    return failure("input_too_large", [{ path: "document", code: "input_too_large" }]);
  }
  if (containsSecretMaterial(raw)) {
    return failure("secret_key_rejected", [{ path: "document", code: "secret_key_rejected" }]);
  }

  const text = raw.trim();
  if (!text) {
    return failure("empty_input", [{ path: "document", code: "empty_input" }]);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return failure("malformed_json", [{ path: "document", code: "malformed_json" }]);
  }

  if (scanSecrets(parsed)) {
    return failure("secret_key_rejected", [{ path: "document", code: "secret_key_rejected" }]);
  }

  const document = asRecord(parsed);
  if (!document) {
    return failure("invalid_document", [{ path: "document", code: "invalid_document" }]);
  }

  const issues: ValidationIssue[] = [];
  const networkRaw = readField(document, "network");
  const network = networkRaw === undefined || networkRaw === null || networkRaw === ""
    ? null
    : readString(networkRaw);

  if (networkRaw !== undefined && networkRaw !== null && networkRaw !== "" && network === null) {
    issues.push({ path: "network", code: "invalid_network" });
  }

  const earlier = parseBatch(readField(document, "earlier", "previous", "batchA"), "earlier", issues);
  const next = parseBatch(readField(document, "next", "current", "batchB"), "next", issues);

  if (earlier === "empty" && next === "empty") {
    return failure("empty_result", [
      { path: "earlier.rows", code: "empty_result" },
      { path: "next.rows", code: "empty_result" }
    ]);
  }

  if (earlier === "empty" || next === "empty") {
    return failure("incomplete_evidence", [
      { path: earlier === "empty" ? "earlier.rows" : "next.rows", code: "incomplete_evidence" }
    ]);
  }

  if (issues.some((issue) => issue.code === "incomplete_evidence")) {
    return failure("incomplete_evidence", issues);
  }

  if (!earlier || !next || issues.length > 0) {
    const code = issues[0]?.code ?? "invalid_document";
    return failure(code, issues.length ? issues : [{ path: "document", code }]);
  }

  return ok({ network, earlier, next });
}
