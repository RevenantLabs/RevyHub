import { addStroops } from "@/features/fee-payer-statement/lib/stroops";
import type { DailyFeeGroup, DailyFeeItem, ResolvedCharge } from "@/features/fee-payer-statement/types";

function emptyGroup(payer: string, utcDay: string): DailyFeeGroup {
  return {
    payer,
    utcDay,
    successfulStroops: "0",
    failedStroops: "0",
    successfulCount: 0,
    failedCount: 0,
    items: []
  };
}

/**
 * Groups actual charged amounts by payer and UTC day.
 *
 * Failed included transactions still cost the fee payer, so they stay in the
 * group and are totalled on their own line instead of being dropped or mixed
 * into the successful spend.
 */
export function groupDailyFees(charges: readonly ResolvedCharge[]): DailyFeeGroup[] {
  const groups = new Map<string, DailyFeeGroup>();

  for (const charge of charges) {
    const key = `${charge.payer}\u0000${charge.utcDay}`;
    const group = groups.get(key) ?? emptyGroup(charge.payer, charge.utcDay);
    const item: DailyFeeItem = {
      row: charge.row,
      hash: charge.hash,
      outerIdentity: charge.outerIdentity,
      feeCharged: charge.feeCharged,
      successful: charge.successful
    };

    group.items.push(item);

    if (charge.successful) {
      group.successfulStroops = addStroops(group.successfulStroops, charge.feeCharged);
      group.successfulCount += 1;
    } else {
      group.failedStroops = addStroops(group.failedStroops, charge.feeCharged);
      group.failedCount += 1;
    }

    groups.set(key, group);
  }

  return [...groups.values()]
    .map((group) => ({
      ...group,
      items: [...group.items].sort((left, right) => left.row - right.row)
    }))
    .sort((left, right) => {
      if (left.utcDay !== right.utcDay) return left.utcDay < right.utcDay ? -1 : 1;
      return left.payer < right.payer ? -1 : left.payer > right.payer ? 1 : 0;
    });
}

export function sumGroupStroops(groups: readonly DailyFeeGroup[], field: "successfulStroops" | "failedStroops"): string {
  return groups.reduce((total, group) => addStroops(total, group[field]), "0");
}
