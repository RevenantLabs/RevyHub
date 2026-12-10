import type {
  AccountReserveImpact,
  SponsorshipChangeRow,
} from "@/features/sponsorship-transfer-impact-auditor/types";

interface MutableImpact {
  beforeUnits: number;
  afterUnits: number;
  createdCount: number;
  removedCount: number;
  reassignedInCount: number;
  reassignedOutCount: number;
}

function getOrCreate(
  map: Map<string, MutableImpact>,
  accountId: string,
): MutableImpact {
  let current = map.get(accountId);
  if (!current) {
    current = {
      beforeUnits: 0,
      afterUnits: 0,
      createdCount: 0,
      removedCount: 0,
      reassignedInCount: 0,
      reassignedOutCount: 0,
    };
    map.set(accountId, current);
  }
  return current;
}

/**
 * Attribute reserve-unit and exact BigInt stroop deltas across every
 * sponsoring account affected by before/after snapshot sponsorship changes.
 */
export function attributeReserveImpact(
  changes: readonly SponsorshipChangeRow[],
  baseReserveStroopsRaw: string,
): AccountReserveImpact[] {
  const baseReserveStroops = BigInt(baseReserveStroopsRaw);
  const byAccount = new Map<string, MutableImpact>();

  for (const row of changes) {
    if (row.beforeSponsor !== null) {
      const acc = getOrCreate(byAccount, row.beforeSponsor);
      acc.beforeUnits += row.beforeUnits;
      if (row.changeKind === "removed") {
        acc.removedCount += 1;
      } else if (row.changeKind === "reassigned") {
        acc.reassignedOutCount += 1;
      }
    }

    if (row.afterSponsor !== null) {
      const acc = getOrCreate(byAccount, row.afterSponsor);
      acc.afterUnits += row.afterUnits;
      if (row.changeKind === "created") {
        acc.createdCount += 1;
      } else if (row.changeKind === "reassigned") {
        acc.reassignedInCount += 1;
      }
    }
  }

  return Array.from(byAccount.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([accountId, acc]) => {
      const deltaUnits = acc.afterUnits - acc.beforeUnits;
      const beforeStroops = BigInt(acc.beforeUnits) * baseReserveStroops;
      const afterStroops = BigInt(acc.afterUnits) * baseReserveStroops;
      const deltaStroops = afterStroops - beforeStroops;

      return {
        accountId,
        beforeUnits: acc.beforeUnits,
        afterUnits: acc.afterUnits,
        deltaUnits,
        beforeStroops: beforeStroops.toString(),
        afterStroops: afterStroops.toString(),
        deltaStroops: deltaStroops.toString(),
        createdCount: acc.createdCount,
        removedCount: acc.removedCount,
        reassignedInCount: acc.reassignedInCount,
        reassignedOutCount: acc.reassignedOutCount,
      };
    });
}
