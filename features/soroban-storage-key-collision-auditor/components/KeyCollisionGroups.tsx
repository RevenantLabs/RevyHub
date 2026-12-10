"use client";

import { Badge } from "@/core/ui/Badge";
import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { copy } from "@/features/soroban-storage-key-collision-auditor/copy";
import {
  formatContractShort,
  formatXdrDigest,
} from "@/features/soroban-storage-key-collision-auditor/lib/format";
import type { CollisionGroup } from "@/features/soroban-storage-key-collision-auditor/types";

export function KeyCollisionGroups({
  groups,
}: {
  groups: readonly CollisionGroup[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.groupsTitle}</CardTitle>
      </CardHeader>
      {groups.length === 0 ? (
        <p className="text-sm text-zinc-400">{copy.noMatchingGroups}</p>
      ) : (
        <ul className="divide-y divide-zinc-800 text-xs">
          {groups.map((group) => (
            <li key={group.canonicalXdrBase64} className="space-y-1.5 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-zinc-100">
                  {group.keyDisplay}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <Badge tone={group.isCollision ? "danger" : "success"}>
                    {group.isCollision
                      ? `Collision (${group.occurrenceCount}x)`
                      : "Unique (1x)"}
                  </Badge>
                  <Badge tone="muted">{group.durability}</Badge>
                </div>
              </div>
              <p className="text-zinc-400">
                Contract: {formatContractShort(group.contractId)} | XDR:{" "}
                <span className="font-mono">
                  {formatXdrDigest(group.canonicalXdrBase64)}
                </span>
              </p>
              <p className="text-zinc-300">
                Rows: {group.sourceRows.map((r) => `${r.rowId} (#${r.rowIndex})`).join(", ")}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
