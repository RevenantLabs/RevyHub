import { ok, type Result } from "@/core/result/result";
import { buildCapacityLedger } from "@/features/recipient-readiness/lib/capacity-ledger";
import { buildRecipientIndex } from "@/features/recipient-readiness/lib/recipient-index";
import type {
  ReadinessDocument,
  ReadinessReport,
  RecipientReadinessErrorCode,
  ResultKind
} from "@/features/recipient-readiness/types";

function resultKind(reportPayments: number, incompleteCount: number): ResultKind {
  if (reportPayments === 0) return "empty";
  if (incompleteCount > 0) return "incomplete_evidence";
  return "complete";
}

/**
 * Reviews whether each payment can be received, using only supplied snapshots.
 *
 * This function never throws for expected failures: parsing already returned
 * codes. An empty payments array is a successful empty result, not an error.
 */
export function runRecipientReadiness(
  document: ReadinessDocument
): Result<ReadinessReport, RecipientReadinessErrorCode> {
  const index = buildRecipientIndex(document.asset, document.payments, document.snapshots);
  const ledger = buildCapacityLedger(index);

  const readyCount = ledger.filter((line) => line.verdict === "ready" || line.verdict === "issuer_return").length;
  const incompleteCount = ledger.filter((line) => line.verdict === "missing_snapshot").length;
  const blockedCount = ledger.length - readyCount - incompleteCount;

  return ok({
    asset: document.asset,
    kind: resultKind(document.payments.length, incompleteCount),
    index,
    ledger,
    readyCount,
    blockedCount,
    incompleteCount
  });
}
