import { err, ok, type Result } from "@/core/result/result";
import { parseAccountId, parseAmount, parseAsset } from "@/features/transaction-dependencies/lib/identity";
import {
  MAX_DRAFTS,
  MAX_OPERATIONS_PER_DRAFT,
  MAX_TOTAL_OPERATIONS
} from "@/features/transaction-dependencies/lib/limits";
import {
  DOCUMENT_FORMAT,
  SUPPORTED_NETWORKS,
  SUPPORTED_OPERATIONS,
  type ChangeTrustOperation,
  type CreateAccountOperation,
  type DecodedDocument,
  type DecodedDraft,
  type DecodedOperation,
  type DocumentNetwork,
  type ExcludedOperation,
  type FieldIssueCode,
  type LedgerEvidence,
  type PaymentOperation,
  type TransactionDependenciesErrorCode,
  type TrustlineEvidence,
  type ValidationIssue
} from "@/features/transaction-dependencies/types";

export type DocumentReadError = TransactionDependenciesErrorCode;

function issue(path: string, code: FieldIssueCode): ValidationIssue {
  return { path, code };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isDecodedOperation(
  value: DecodedOperation | ExcludedOperation
): value is DecodedOperation {
  return "sourceAccount" in value;
}

function readNetwork(raw: unknown, issues: ValidationIssue[]): DocumentNetwork | null {
  if (typeof raw !== "string" || !raw.trim()) {
    issues.push(issue("network", "missing_field"));
    return null;
  }
  if (!(SUPPORTED_NETWORKS as readonly string[]).includes(raw)) {
    issues.push(issue("network", "invalid_field"));
    return null;
  }
  return raw as DocumentNetwork;
}

function readAccount(raw: unknown, path: string, issues: ValidationIssue[]): string | null {
  if (raw === undefined) {
    issues.push(issue(path, "missing_field"));
    return null;
  }
  const parsed = parseAccountId(raw);
  if (parsed.ok) return parsed.value;
  issues.push(issue(path, "invalid_address"));
  return null;
}

function readOperation(
  raw: unknown,
  path: string,
  index: number,
  draftSource: string,
  issues: ValidationIssue[]
): DecodedOperation | ExcludedOperation | null {
  if (!isRecord(raw)) {
    issues.push(issue(path, "invalid_field"));
    return null;
  }

  if (typeof raw.type !== "string" || !raw.type.trim()) {
    issues.push(issue(`${path}.type`, "missing_field"));
    return null;
  }

  const type = raw.type.trim();
  if (!(SUPPORTED_OPERATIONS as readonly string[]).includes(type)) {
    return { index, type };
  }

  let sourceAccount = draftSource;
  if (raw.sourceAccount !== undefined) {
    const parsedSource = readAccount(raw.sourceAccount, `${path}.sourceAccount`, issues);
    if (!parsedSource) return null;
    sourceAccount = parsedSource;
  }

  if (type === "createAccount") {
    const destination = readAccount(raw.destination, `${path}.destination`, issues);
    const startingBalance = parseAmount(raw.startingBalance);
    if (!startingBalance.ok) {
      issues.push(
        issue(
          `${path}.startingBalance`,
          raw.startingBalance === undefined ? "missing_field" : "invalid_amount"
        )
      );
    }
    if (!destination || !startingBalance.ok) return null;
    const operation: CreateAccountOperation = {
      index,
      type,
      sourceAccount,
      destination,
      startingBalance: startingBalance.value
    };
    return operation;
  }

  if (type === "changeTrust") {
    const asset = parseAsset(raw.asset ?? raw.line);
    if (!asset.ok) {
      issues.push(
        issue(
          `${path}.asset`,
          raw.asset === undefined && raw.line === undefined ? "missing_field" : "invalid_asset"
        )
      );
      return null;
    }
    const limitRaw = raw.limit === undefined ? "922337203685.4775807" : raw.limit;
    const limit = parseAmount(limitRaw, { allowZero: true });
    if (!limit.ok) {
      issues.push(issue(`${path}.limit`, "invalid_amount"));
      return null;
    }
    const operation: ChangeTrustOperation = {
      index,
      type,
      sourceAccount,
      asset: asset.value,
      limit: limit.value
    };
    return operation;
  }

  const destination = readAccount(raw.destination, `${path}.destination`, issues);
  const asset = parseAsset(raw.asset);
  if (!asset.ok) {
    issues.push(issue(`${path}.asset`, raw.asset === undefined ? "missing_field" : "invalid_asset"));
  }
  const amount = parseAmount(raw.amount);
  if (!amount.ok) {
    issues.push(issue(`${path}.amount`, raw.amount === undefined ? "missing_field" : "invalid_amount"));
  }
  if (!destination || !asset.ok || !amount.ok) return null;
  const operation: PaymentOperation = {
    index,
    type: "payment",
    sourceAccount,
    destination,
    asset: asset.value,
    amount: amount.value
  };
  return operation;
}

function readEvidence(raw: unknown, issues: ValidationIssue[]): LedgerEvidence {
  if (raw === undefined) {
    return { present: false, accounts: [], trustlines: [] };
  }
  if (!isRecord(raw)) {
    issues.push(issue("evidence", "invalid_field"));
    return { present: false, accounts: [], trustlines: [] };
  }

  const accounts: string[] = [];
  if (raw.accounts !== undefined) {
    if (!Array.isArray(raw.accounts)) {
      issues.push(issue("evidence.accounts", "invalid_field"));
    } else {
      raw.accounts.forEach((entry, index) => {
        const account = readAccount(entry, `evidence.accounts[${index}]`, issues);
        if (account) accounts.push(account);
      });
    }
  }

  const trustlines: TrustlineEvidence[] = [];
  if (raw.trustlines !== undefined) {
    if (!Array.isArray(raw.trustlines)) {
      issues.push(issue("evidence.trustlines", "invalid_field"));
    } else {
      raw.trustlines.forEach((entry, index) => {
        const path = `evidence.trustlines[${index}]`;
        if (!isRecord(entry)) {
          issues.push(issue(path, "invalid_field"));
          return;
        }
        const account = readAccount(entry.account, `${path}.account`, issues);
        const asset = parseAsset(entry.asset);
        if (!asset.ok) issues.push(issue(`${path}.asset`, "invalid_asset"));
        if (account && asset.ok) trustlines.push({ account, asset: asset.value });
      });
    }
  }

  return { present: true, accounts, trustlines };
}

/**
 * Turns a parsed JSON value into a decoded draft document.
 *
 * Field problems are collected with paths so the UI can point at the draft or
 * operation that needs fixing. Expected failures stay in a Result.
 */
export function readDecodedDocument(
  raw: unknown
): Result<DecodedDocument, DocumentReadError, ValidationIssue[]> {
  if (!isRecord(raw)) return err("invalid_input");

  const issues: ValidationIssue[] = [];

  if (raw.format !== DOCUMENT_FORMAT) {
    return err("unsupported_format");
  }

  const network = readNetwork(raw.network, issues);

  if (!Array.isArray(raw.drafts)) {
    issues.push(issue("drafts", raw.drafts === undefined ? "missing_field" : "invalid_field"));
    return err("invalid_document", issues);
  }

  if (raw.drafts.length > MAX_DRAFTS) {
    issues.push(issue("drafts", "too_many_drafts"));
    return err("invalid_document", issues);
  }

  const drafts: DecodedDraft[] = [];
  const seenIds = new Set<string>();
  let totalOperations = 0;

  raw.drafts.forEach((entry, draftIndex) => {
    const path = `drafts[${draftIndex}]`;
    if (!isRecord(entry)) {
      issues.push(issue(path, "invalid_field"));
      return;
    }

    if (typeof entry.id !== "string" || !entry.id.trim()) {
      issues.push(issue(`${path}.id`, "missing_field"));
    } else if (seenIds.has(entry.id.trim())) {
      issues.push(issue(`${path}.id`, "duplicate_draft_id"));
    } else {
      seenIds.add(entry.id.trim());
    }

    const sourceAccount = readAccount(entry.sourceAccount, `${path}.sourceAccount`, issues);

    if (!Array.isArray(entry.operations)) {
      issues.push(
        issue(`${path}.operations`, entry.operations === undefined ? "missing_field" : "invalid_field")
      );
      return;
    }
    if (entry.operations.length === 0) {
      issues.push(issue(`${path}.operations`, "empty_operations"));
    }
    if (entry.operations.length > MAX_OPERATIONS_PER_DRAFT) {
      issues.push(issue(`${path}.operations`, "too_many_operations"));
      return;
    }

    totalOperations += entry.operations.length;

    const operations: DecodedOperation[] = [];
    const exclusions: ExcludedOperation[] = [];

    if (sourceAccount) {
      entry.operations.forEach((operation, operationIndex) => {
        const parsed = readOperation(
          operation,
          `${path}.operations[${operationIndex}]`,
          operationIndex,
          sourceAccount,
          issues
        );
        if (!parsed) return;
        if (isDecodedOperation(parsed)) operations.push(parsed);
        else exclusions.push(parsed);
      });
    }

    if (typeof entry.id === "string" && entry.id.trim() && sourceAccount) {
      drafts.push({
        index: draftIndex,
        id: entry.id.trim(),
        sourceAccount,
        operations,
        exclusions
      });
    }
  });

  if (totalOperations > MAX_TOTAL_OPERATIONS) {
    issues.push(issue("drafts", "too_many_operations"));
  }

  const evidence = readEvidence(raw.evidence, issues);

  if (issues.length || !network) {
    return err("invalid_document", issues.length ? issues : [issue("network", "invalid_field")]);
  }

  return ok({
    format: DOCUMENT_FORMAT,
    network,
    drafts,
    evidence
  });
}
