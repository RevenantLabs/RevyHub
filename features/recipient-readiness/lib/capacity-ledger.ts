import { fromStroops, remainingCapacity } from "@/features/recipient-readiness/lib/amounts";
import type {
  CapacityLine,
  IndexedPayment,
  LedgerVerdict
} from "@/features/recipient-readiness/types";

interface RunningBalance {
  balance: bigint;
  limit: bigint;
  buyingLiabilities: bigint;
}

function verdictFor(row: IndexedPayment): LedgerVerdict {
  if (row.joinKind === "issuer") return "issuer_return";
  if (row.joinKind === "missing_snapshot") return "missing_snapshot";
  if (row.joinKind === "missing_trustline") return "missing_trustline";
  if (!row.trustline?.isAuthorized) return "authorization_blocker";
  return "ready";
}

/**
 * Classifies each indexed payment in row order.
 *
 * Capacity uses `limit − balance − buying_liabilities`. Only a `ready` row
 * consumes capacity, so a later payment to the same destination sees the
 * reduced remainder. Two rows that each fit alone can therefore fail together.
 *
 * Issuer returns, authorization blockers and missing evidence do not change
 * the running balance: those payments would not credit the trustline.
 */
export function buildCapacityLedger(index: readonly IndexedPayment[]): CapacityLine[] {
  const running = new Map<string, RunningBalance>();

  return index.map((row) => {
    const baseVerdict = verdictFor(row);

    if (baseVerdict !== "ready" || !row.trustline) {
      return {
        row: row.row,
        destination: row.destination,
        amount: row.amount,
        verdict: baseVerdict,
        remainingBefore: row.trustline
          ? fromStroops(
              remainingCapacity(
                row.trustline.limitStroops,
                row.trustline.balanceStroops,
                row.trustline.buyingLiabilitiesStroops
              )
            )
          : null,
        remainingAfter: null,
        buyingLiabilities: row.trustline?.buyingLiabilities ?? null,
        shortfall: null
      };
    }

    const key = row.destination;
    const current =
      running.get(key) ??
      ({
        balance: row.trustline.balanceStroops,
        limit: row.trustline.limitStroops,
        buyingLiabilities: row.trustline.buyingLiabilitiesStroops
      } satisfies RunningBalance);

    const remainingBefore = remainingCapacity(
      current.limit,
      current.balance,
      current.buyingLiabilities
    );

    if (row.amountStroops > remainingBefore) {
      return {
        row: row.row,
        destination: row.destination,
        amount: row.amount,
        verdict: "capacity_shortfall",
        remainingBefore: fromStroops(remainingBefore),
        remainingAfter: fromStroops(remainingBefore),
        buyingLiabilities: fromStroops(current.buyingLiabilities),
        shortfall: fromStroops(row.amountStroops - remainingBefore)
      };
    }

    current.balance += row.amountStroops;
    running.set(key, current);

    const remainingAfter = remainingCapacity(
      current.limit,
      current.balance,
      current.buyingLiabilities
    );

    return {
      row: row.row,
      destination: row.destination,
      amount: row.amount,
      verdict: "ready",
      remainingBefore: fromStroops(remainingBefore),
      remainingAfter: fromStroops(remainingAfter),
      buyingLiabilities: fromStroops(current.buyingLiabilities),
      shortfall: null
    };
  });
}
