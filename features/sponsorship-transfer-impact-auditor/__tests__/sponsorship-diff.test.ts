import { describe, expect, it } from "vitest";
import {
  decodeSnapshotBundle,
  diffSponsorshipSnapshots,
} from "@/features/sponsorship-transfer-impact-auditor/lib/sponsorship-diff";
import {
  boundaryAfterSnapshot,
  boundaryBeforeSnapshot,
  invalidBase64,
  ledgerEntryDataOnlyBase64,
} from "@/features/sponsorship-transfer-impact-auditor/fixtures/boundary.fixture";
import {
  NORMAL_NEW_SPONSOR,
  NORMAL_OLD_SPONSOR,
  normalAfterSnapshot,
  normalBeforeSnapshot,
} from "@/features/sponsorship-transfer-impact-auditor/fixtures/normal.fixture";

describe("sponsorship-diff", () => {
  it("separates creation, reassignment, and unchanged sponsorship across entries and signers", () => {
    const before = decodeSnapshotBundle(normalBeforeSnapshot, "before");
    const after = decodeSnapshotBundle(normalAfterSnapshot, "after");
    const { changes, pairGaps } = diffSponsorshipSnapshots(before, after);

    expect(pairGaps).toEqual([]);
    const signerChange = changes.find((c) => c.entryKind === "signer");
    const trustlineChange = changes.find((c) => c.entryKind === "trustline");

    expect(signerChange).toMatchObject({
      changeKind: "created",
      beforeSponsor: null,
      afterSponsor: NORMAL_NEW_SPONSOR,
      afterUnits: 1,
    });
    expect(trustlineChange).toMatchObject({
      changeKind: "reassigned",
      beforeSponsor: NORMAL_OLD_SPONSOR,
      afterSponsor: NORMAL_NEW_SPONSOR,
      beforeUnits: 1,
      afterUnits: 1,
    });
  });

  it("reports removed entries, incomplete pairs, and account counter disagreements as evidence gaps", () => {
    const before = decodeSnapshotBundle(boundaryBeforeSnapshot, "before");
    const after = decodeSnapshotBundle(boundaryAfterSnapshot, "after");
    const { changes, pairGaps } = diffSponsorshipSnapshots(before, after);

    expect(before.evidenceGaps.some((g) => g.code === "counter_mismatch")).toBe(true);
    expect(pairGaps.some((g) => g.code === "missing_snapshot_entry")).toBe(true);
    expect(changes.filter((c) => c.changeKind === "removed")).toHaveLength(2);
  });

  it("flags bare LedgerEntryData bundles as missing LedgerEntryExtensionV1 evidence", () => {
    const decoded = decodeSnapshotBundle(ledgerEntryDataOnlyBase64, "before");
    expect(
      decoded.evidenceGaps.some((g) => g.code === "ledger_entry_data_only"),
    ).toBe(true);
  });

  it("throws SponsorshipDecodeError for malformed base64", () => {
    expect(() => decodeSnapshotBundle(invalidBase64, "before")).toThrow();
  });
});
