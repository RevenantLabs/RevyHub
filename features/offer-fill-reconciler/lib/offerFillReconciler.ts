import { err, ok, type Result } from "@/core/result/result";
import { reconcileOfferTimeline } from "@/features/offer-fill-reconciler/lib/fill-reconciliation";
import { collectAndDeduplicateOfferEvidence } from "@/features/offer-fill-reconciler/lib/offer-evidence";
import { mapOfferFillError } from "@/features/offer-fill-reconciler/lib/offerFillReconciler.errors";
import type {
  OfferFillErrorCode,
  OfferReconciliationResult,
  ValidatedOfferReconcileInput,
} from "@/features/offer-fill-reconciler/types";

export function reconcileOfferFillEvidence(
  input: ValidatedOfferReconcileInput,
): Result<OfferReconciliationResult, OfferFillErrorCode> {
  try {
    const evidence = collectAndDeduplicateOfferEvidence(input);
    const reconciled = reconcileOfferTimeline(evidence);
    return ok(reconciled);
  } catch (error) {
    return err(mapOfferFillError(error));
  }
}
