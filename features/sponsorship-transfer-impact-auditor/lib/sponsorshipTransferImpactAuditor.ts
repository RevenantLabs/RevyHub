import { err, ok, type Result } from "@/core/result/result";
import { attributeReserveImpact } from "@/features/sponsorship-transfer-impact-auditor/lib/reserve-attribution";
import {
  decodeSnapshotBundle,
  diffSponsorshipSnapshots,
} from "@/features/sponsorship-transfer-impact-auditor/lib/sponsorship-diff";
import { mapSponsorshipAuditError } from "@/features/sponsorship-transfer-impact-auditor/lib/sponsorshipTransferImpactAuditor.errors";
import type {
  SponsorshipAuditErrorCode,
  SponsorshipTransferAuditResult,
  ValidatedSponsorshipAuditInput,
} from "@/features/sponsorship-transfer-impact-auditor/types";

export function auditSponsorshipTransferImpact(
  input: ValidatedSponsorshipAuditInput,
): Result<SponsorshipTransferAuditResult, SponsorshipAuditErrorCode> {
  try {
    const before = decodeSnapshotBundle(input.beforeSnapshotRaw, "before");
    const after = decodeSnapshotBundle(input.afterSnapshotRaw, "after");
    const { changes, pairGaps } = diffSponsorshipSnapshots(before, after);
    const accountImpacts = attributeReserveImpact(
      changes,
      input.baseReserveStroops,
    );

    const createdCount = changes.filter((c) => c.changeKind === "created").length;
    const removedCount = changes.filter((c) => c.changeKind === "removed").length;
    const reassignedCount = changes.filter(
      (c) => c.changeKind === "reassigned",
    ).length;
    const unchangedCount = changes.filter(
      (c) => c.changeKind === "unchanged",
    ).length;

    return ok({
      beforeLedgerSeq: before.ledgerSeq,
      afterLedgerSeq: after.ledgerSeq,
      baseReserveXlm: input.baseReserveXlm,
      baseReserveStroops: input.baseReserveStroops,
      changes,
      accountImpacts,
      evidenceGaps: [
        ...before.evidenceGaps,
        ...after.evidenceGaps,
        ...pairGaps,
      ],
      totals: {
        totalRecordsCompared: changes.length,
        createdCount,
        removedCount,
        reassignedCount,
        unchangedCount,
      },
    });
  } catch (error) {
    return err(mapSponsorshipAuditError(error));
  }
}
