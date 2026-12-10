"use client";

import { Badge } from "@/core/ui/Badge";
import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { copy } from "@/features/ttl-extension-cost-comparator/copy";
import type { CanonicalFootprintKey } from "@/features/ttl-extension-cost-comparator/types";

export interface FootprintDiffItem extends CanonicalFootprintKey {
  status: "added" | "missing" | "shared";
}

const badgeByStatus = {
  added: "warning",
  missing: "danger",
  shared: "success",
} as const;

export function FootprintCoverageDiff({
  items,
}: {
  items: readonly FootprintDiffItem[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.footprintTitle}</CardTitle>
      </CardHeader>
      {items.length === 0 ? (
        <p className="text-sm text-zinc-400">{copy.noMatchingKeys}</p>
      ) : (
        <ul className="divide-y divide-zinc-800 text-xs">
          {items.map((item) => (
            <li
              key={`${item.status}:${item.canonicalKeyBase64}`}
              className="flex flex-wrap items-center justify-between gap-2 py-2.5"
            >
              <div className="min-w-0">
                <p className="font-mono text-zinc-100">{item.label}</p>
                <p className="text-zinc-400">Access: {item.access}</p>
              </div>
              <Badge tone={badgeByStatus[item.status]}>{item.status}</Badge>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
