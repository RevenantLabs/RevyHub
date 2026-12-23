import { compareUint, subUint } from "@/features/storage-trends/lib/bounds";
import { indexEntries } from "@/features/storage-trends/lib/entry-sizes";
import type {
  GrowthFinding,
  MeasuredEntry,
  SnapshotMeasurement,
  SnapshotTotals
} from "@/features/storage-trends/types";

function findingBase(entry: MeasuredEntry, beforeLedger: string, afterLedger: string) {
  return {
    contractId: entry.contractId,
    durability: entry.durability,
    canonicalKey: entry.canonicalKey,
    keyLabel: entry.keyLabel,
    beforeLedgerSeq: beforeLedger,
    afterLedgerSeq: afterLedger
  };
}

/**
 * Builds per-snapshot byte totals and the largest growth contributors.
 *
 * A key that is absent from a later snapshot is a removal only when that
 * snapshot is complete. A missing page or a partial export is incomplete
 * evidence, so the absence is labelled unknown rather than a shrink.
 */
export function rankGrowth(snapshots: SnapshotMeasurement[]): {
  totals: SnapshotTotals[];
  findings: GrowthFinding[];
  contributors: GrowthFinding[];
  evidenceComplete: boolean;
} {
  const totals: SnapshotTotals[] = snapshots.map((snapshot) => ({
    ledgerSeq: snapshot.ledgerSeq,
    complete: snapshot.complete,
    observedEncodedBytes: snapshot.observedEncodedBytes,
    entryCount: snapshot.entryCount,
    rentEstimateStroops: snapshot.rentEstimateStroops,
    missingPageIndexes: snapshot.missingPageIndexes
  }));

  const findings: GrowthFinding[] = [];
  let evidenceComplete = snapshots.every((snapshot) => snapshot.complete);

  for (let i = 1; i < snapshots.length; i += 1) {
    const before = snapshots[i - 1];
    const after = snapshots[i];
    const beforeIndex = indexEntries(before);
    const afterIndex = indexEntries(after);
    const ids = new Set([...beforeIndex.keys(), ...afterIndex.keys()]);

    for (const id of ids) {
      const left = beforeIndex.get(id);
      const right = afterIndex.get(id);

      if (left && right) {
        const delta = subUint(right.encodedBytes, left.encodedBytes);
        findings.push({
          ...findingBase(left, before.ledgerSeq, after.ledgerSeq),
          kind: delta === "0" ? "unchanged" : "resized",
          beforeBytes: left.encodedBytes,
          afterBytes: right.encodedBytes,
          deltaBytes: delta,
          beforePath: left.sourcePath,
          afterPath: right.sourcePath
        });
        continue;
      }

      if (!left && right) {
        const knownNew = before.complete;
        if (!knownNew) evidenceComplete = false;
        findings.push({
          ...findingBase(right, before.ledgerSeq, after.ledgerSeq),
          kind: knownNew ? "newly_observed" : "unknown_appearance",
          beforeBytes: knownNew ? "0" : null,
          afterBytes: right.encodedBytes,
          deltaBytes: knownNew ? right.encodedBytes : null,
          beforePath: null,
          afterPath: right.sourcePath
        });
        continue;
      }

      if (left && !right) {
        const knownRemoved = after.complete;
        if (!knownRemoved) evidenceComplete = false;
        findings.push({
          ...findingBase(left, before.ledgerSeq, after.ledgerSeq),
          kind: knownRemoved ? "removed" : "unknown_absence",
          beforeBytes: left.encodedBytes,
          afterBytes: knownRemoved ? "0" : null,
          deltaBytes: knownRemoved ? subUint("0", left.encodedBytes) : null,
          beforePath: left.sourcePath,
          afterPath: null
        });
      }
    }
  }

  findings.sort((a, b) => {
    const byAfter = compareUint(a.afterLedgerSeq, b.afterLedgerSeq);
    if (byAfter !== 0) return byAfter;
    const byContract = a.contractId.localeCompare(b.contractId);
    if (byContract !== 0) return byContract;
    return a.canonicalKey.localeCompare(b.canonicalKey);
  });

  const contributors = findings
    .filter((finding) => finding.deltaBytes !== null && compareUint(finding.deltaBytes, "0") > 0)
    .sort((a, b) => {
      const byDelta = compareUint(b.deltaBytes as string, a.deltaBytes as string);
      if (byDelta !== 0) return byDelta;
      return a.canonicalKey.localeCompare(b.canonicalKey);
    });

  return { totals, findings, contributors, evidenceComplete };
}
