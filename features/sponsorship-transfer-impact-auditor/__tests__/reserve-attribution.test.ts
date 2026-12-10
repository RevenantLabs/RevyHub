import { describe, expect, it } from "vitest";
import { attributeReserveImpact } from "@/features/sponsorship-transfer-impact-auditor/lib/reserve-attribution";
import {
  NORMAL_NEW_SPONSOR,
  NORMAL_OLD_SPONSOR,
  NORMAL_OWNER_ACCOUNT,
} from "@/features/sponsorship-transfer-impact-auditor/fixtures/normal.fixture";

describe("attributeReserveImpact", () => {
  it("calculates exact reserve units and BigInt XLM stroops using arbitrary base reserves", () => {
    const impacts = attributeReserveImpact(
      [
        {
          canonicalKey: `trustline:${NORMAL_OWNER_ACCOUNT}:USDC`,
          entryKind: "trustline",
          ownerAccount: NORMAL_OWNER_ACCOUNT,
          changeKind: "reassigned",
          beforeSponsor: NORMAL_OLD_SPONSOR,
          afterSponsor: NORMAL_NEW_SPONSOR,
          beforeUnits: 1,
          afterUnits: 1,
          detailLabel: "Trustline USDC",
          entryRemoved: false,
        },
        {
          canonicalKey: `signer:${NORMAL_OWNER_ACCOUNT}:signer1`,
          entryKind: "signer",
          ownerAccount: NORMAL_OWNER_ACCOUNT,
          changeKind: "created",
          beforeSponsor: null,
          afterSponsor: NORMAL_NEW_SPONSOR,
          beforeUnits: 0,
          afterUnits: 1,
          detailLabel: "Signer",
          entryRemoved: false,
        },
      ],
      "12500000", // 1.25 XLM per unit
    );

    const oldImpact = impacts.find((i) => i.accountId === NORMAL_OLD_SPONSOR);
    const newImpact = impacts.find((i) => i.accountId === NORMAL_NEW_SPONSOR);

    expect(oldImpact).toMatchObject({
      beforeUnits: 1,
      afterUnits: 0,
      deltaUnits: -1,
      deltaStroops: "-12500000",
    });
    expect(newImpact).toMatchObject({
      beforeUnits: 0,
      afterUnits: 2,
      deltaUnits: 2,
      deltaStroops: "25000000",
    });
  });
});
