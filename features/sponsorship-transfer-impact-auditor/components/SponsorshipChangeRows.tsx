"use client";

import { Badge } from "@/core/ui/Badge";
import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import {
  changeKindLabels,
  copy,
} from "@/features/sponsorship-transfer-impact-auditor/copy";
import { formatAccountShort } from "@/features/sponsorship-transfer-impact-auditor/lib/format";
import type { SponsorshipChangeRow } from "@/features/sponsorship-transfer-impact-auditor/types";

const toneByKind = {
  created: "success",
  removed: "danger",
  reassigned: "warning",
  unchanged: "muted",
} as const;

export function SponsorshipChangeRows({
  rows,
}: {
  rows: readonly SponsorshipChangeRow[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.changesTitle}</CardTitle>
      </CardHeader>
      {rows.length === 0 ? (
        <p className="text-sm text-zinc-400">{copy.noMatchingChanges}</p>
      ) : (
        <ul className="divide-y divide-zinc-800 text-sm">
          {rows.map((row) => (
            <li key={row.canonicalKey} className="space-y-1 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs text-zinc-100">
                  {row.canonicalKey}
                </span>
                <Badge tone={toneByKind[row.changeKind]}>
                  {changeKindLabels[row.changeKind]}
                </Badge>
              </div>
              <p className="text-xs text-zinc-400">{row.detailLabel}</p>
              <div className="flex flex-wrap gap-4 text-xs text-zinc-300">
                <span>
                  Before sponsor:{" "}
                  {row.beforeSponsor
                    ? formatAccountShort(row.beforeSponsor)
                    : "None"}
                </span>
                <span>
                  After sponsor:{" "}
                  {row.afterSponsor
                    ? formatAccountShort(row.afterSponsor)
                    : "None"}
                </span>
                <span>
                  Units: {row.beforeUnits} -&gt; {row.afterUnits}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
