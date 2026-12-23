import type {
  AccountSnapshot,
  IndexedPayment,
  IssuedAsset,
  JoinKind,
  PaymentInput,
  TrustlineSnapshot
} from "@/features/recipient-readiness/types";

function findTrustline(
  snapshot: AccountSnapshot,
  asset: IssuedAsset
): TrustlineSnapshot | null {
  return (
    snapshot.trustlines.find(
      (line) => line.assetCode === asset.code && line.assetIssuer === asset.issuer
    ) ?? null
  );
}

/**
 * Joins each payment to its destination snapshot and matching trustline.
 *
 * A destination with no snapshot is `missing_snapshot`. A snapshot that has no
 * trustline for this asset is `missing_trustline`. Those two outcomes stay
 * distinct because one is incomplete evidence and the other is a known gap.
 *
 * A payment to the asset issuer is `issuer`: the issuer does not hold a
 * trustline for its own asset, so a missing trustline there is expected.
 */
export function buildRecipientIndex(
  asset: IssuedAsset,
  payments: readonly PaymentInput[],
  snapshots: readonly AccountSnapshot[]
): IndexedPayment[] {
  const byAccount = new Map(snapshots.map((snapshot) => [snapshot.accountId, snapshot]));

  return payments.map((payment) => {
    if (payment.destination === asset.issuer) {
      return {
        row: payment.row,
        destination: payment.destination,
        amount: payment.amount,
        amountStroops: payment.amountStroops,
        joinKind: "issuer" satisfies JoinKind,
        snapshot: byAccount.get(payment.destination) ?? null,
        trustline: null
      };
    }

    const snapshot = byAccount.get(payment.destination) ?? null;
    if (!snapshot) {
      return {
        row: payment.row,
        destination: payment.destination,
        amount: payment.amount,
        amountStroops: payment.amountStroops,
        joinKind: "missing_snapshot",
        snapshot: null,
        trustline: null
      };
    }

    const trustline = findTrustline(snapshot, asset);
    return {
      row: payment.row,
      destination: payment.destination,
      amount: payment.amount,
      amountStroops: payment.amountStroops,
      joinKind: trustline ? "joined" : "missing_trustline",
      snapshot,
      trustline
    };
  });
}
