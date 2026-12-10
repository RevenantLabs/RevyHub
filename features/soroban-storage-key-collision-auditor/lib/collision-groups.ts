import type { CanonicalizedBatchResult } from "@/features/soroban-storage-key-collision-auditor/lib/key-canonicalization";
import type {
  CollisionGroup,
  StorageKeyCollisionResult,
} from "@/features/soroban-storage-key-collision-auditor/types";

/**
 * Group canonical LedgerKey XDR identities so identical keys within the same
 * contract and durability collapse into collision groups, while identical
 * ScVal keys in different contracts or durabilities remain separate.
 */
export function groupKeyCollisions(
  batch: CanonicalizedBatchResult,
): StorageKeyCollisionResult {
  const byCanonicalXdr = new Map<string, CollisionGroup>();

  for (const rec of batch.validRecords) {
    let group = byCanonicalXdr.get(rec.canonicalXdrBase64);
    if (!group) {
      group = {
        canonicalXdrBase64: rec.canonicalXdrBase64,
        contractId: rec.contractId,
        durability: rec.durability,
        keyTypeLabel: rec.keyTypeLabel,
        keyDisplay: rec.keyDisplay,
        occurrenceCount: 0,
        isCollision: false,
        sourceRows: [],
      };
      byCanonicalXdr.set(rec.canonicalXdrBase64, group);
    }
    group.occurrenceCount += 1;
    group.isCollision = group.occurrenceCount > 1;
    group.sourceRows.push({
      rowId: rec.rowId,
      rowIndex: rec.rowIndex,
      sourceFormat: rec.sourceFormat,
    });
  }

  const groups = Array.from(byCanonicalXdr.values()).sort((a, b) => {
    if (a.isCollision !== b.isCollision) return a.isCollision ? -1 : 1;
    if (b.occurrenceCount !== a.occurrenceCount) {
      return b.occurrenceCount - a.occurrenceCount;
    }
    return a.canonicalXdrBase64.localeCompare(b.canonicalXdrBase64);
  });

  const collisionGroupCount = groups.filter((g) => g.isCollision).length;
  const uniqueGroupCount = groups.length - collisionGroupCount;

  return {
    totalSubmitted: batch.totalSubmitted,
    validCount: batch.validRecords.length,
    invalidCount: batch.invalidRows.length,
    collisionGroupCount,
    uniqueGroupCount,
    groups,
    invalidRows: batch.invalidRows,
  };
}
