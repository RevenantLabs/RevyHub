import { err, ok, type Result } from "@/core/result/result";
import { orderDrafts } from "@/features/transaction-dependencies/lib/dependency-order";
import { readDecodedDocument } from "@/features/transaction-dependencies/lib/document";
import { extractDocumentRequirements } from "@/features/transaction-dependencies/lib/draft-requirements";
import { parseDraftInput, parseDraftJson } from "@/features/transaction-dependencies/schema";
import type {
  ResultKind,
  TransactionDependenciesErrorCode,
  TransactionDependenciesResult,
  UnresolvedPrerequisite,
  ValidationIssue
} from "@/features/transaction-dependencies/types";

export type MapFailure = {
  code: TransactionDependenciesErrorCode;
  issues?: ValidationIssue[];
};

function resultKind(
  draftCount: number,
  cycles: number,
  unresolved: readonly UnresolvedPrerequisite[]
): ResultKind {
  if (draftCount === 0) return "empty";
  if (cycles > 0) return "cycle";
  if (unresolved.some((item) => item.kind === "missing_account" || item.kind === "missing_trustline" || item.kind === "account_already_exists" || item.kind === "duplicate_producer")) {
    return "unresolved";
  }
  if (unresolved.some((item) => item.kind === "incomplete_account" || item.kind === "incomplete_trustline")) {
    return "incomplete";
  }
  return "ordered";
}

/**
 * Parses pasted decoded drafts and derives ordering constraints.
 *
 * The function never throws for expected input problems and never submits or
 * decodes a signed envelope.
 */
export function mapTransactionDependencies(
  raw: string
): Result<TransactionDependenciesResult, MapFailure> {
  const bounded = parseDraftInput(raw);
  if (!bounded.ok) return err({ code: bounded.code });

  const parsed = parseDraftJson(bounded.value);
  if (!parsed.ok) return err({ code: parsed.code });

  const document = readDecodedDocument(parsed.value);
  if (!document.ok) {
    if (Array.isArray(document.code)) {
      return err({ code: "invalid_document", issues: document.code });
    }
    return err({ code: document.code });
  }

  const requirements = extractDocumentRequirements(document.value);
  const order = orderDrafts(requirements, document.value);

  return ok({
    network: document.value.network,
    draftCount: document.value.drafts.length,
    resultKind: resultKind(document.value.drafts.length, order.cycles.length, order.unresolved),
    evidencePresent: document.value.evidence.present,
    requirements,
    order
  });
}
