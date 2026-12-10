import { describe, expect, it } from "vitest";
import { auditSponsorshipTransferImpact } from "@/features/sponsorship-transfer-impact-auditor/lib/sponsorshipTransferImpactAuditor";
import {
  boundaryAfterSnapshot,
  boundaryBeforeSnapshot,
  invalidBase64,
} from "@/features/sponsorship-transfer-impact-auditor/fixtures/boundary.fixture";
import {
  NORMAL_NEW_SPONSOR,
  NORMAL_OLD_SPONSOR,
  normalAfterSnapshot,
  normalBeforeSnapshot,
} from "@/features/sponsorship-transfer-impact-auditor/fixtures/normal.fixture";

describe("auditSponsorshipTransferImpact", () => {
  it("audits normal snapshot pair with non-default base reserve without hardcoding 0.5", () => {
    const result = auditSponsorshipTransferImpact({
      beforeSnapshotRaw: normalBeforeSnapshot,
      afterSnapshotRaw: normalAfterSnapshot,
      baseReserveXlm: "1.0",
      baseReserveStroops: "10000000",
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.totals.createdCount).toBe(1);
      expect(result.value.totals.reassignedCount).toBe(1);
      expect(
        result.value.accountImpacts.find(
          (i) => i.accountId === NORMAL_OLD_SPONSOR,
        )?.deltaStroops,
      ).toBe("-10000000");
      expect(
        result.value.accountImpacts.find(
          (i) => i.accountId === NORMAL_NEW_SPONSOR,
        )?.deltaStroops,
      ).toBe("20000000");
    }
  });

  it("preserves evidence gaps from account counter disagreements and incomplete pairs", () => {
    const result = auditSponsorshipTransferImpact({
      beforeSnapshotRaw: boundaryBeforeSnapshot,
      afterSnapshotRaw: boundaryAfterSnapshot,
      baseReserveXlm: "0.5",
      baseReserveStroops: "5000000",
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.evidenceGaps.length).toBeGreaterThanOrEqual(2);
      expect(
        result.value.evidenceGaps.some((g) => g.code === "counter_mismatch"),
      ).toBe(true);
    }
  });

  it("returns malformed_data when XDR cannot be decoded", () => {
    const result = auditSponsorshipTransferImpact({
      beforeSnapshotRaw: invalidBase64,
      afterSnapshotRaw: normalAfterSnapshot,
      baseReserveXlm: "0.5",
      baseReserveStroops: "5000000",
    });
    expect(result).toEqual({ ok: false, code: "malformed_data", detail: undefined });
  });
});
