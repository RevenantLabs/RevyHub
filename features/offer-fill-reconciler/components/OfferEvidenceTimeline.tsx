"use client";

import { Badge } from "@/core/ui/Badge";
import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { copy } from "@/features/offer-fill-reconciler/copy";
import type { RawOfferRecord } from "@/features/offer-fill-reconciler/types";

const toneByKind = {
  trade_fill: "success",
  offer_created: "info",
  offer_updated: "warning",
  offer_removed: "danger",
  manage_offer_op: "muted",
} as const;

export function OfferEvidenceTimeline({
  rows,
}: {
  rows: readonly RawOfferRecord[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.timelineTitle}</CardTitle>
      </CardHeader>
      {rows.length === 0 ? (
        <p className="text-sm text-zinc-400">{copy.noMatchingRows}</p>
      ) : (
        <ul className="divide-y divide-zinc-800 text-xs">
          {rows.map((row) => (
            <li key={`${row.source}:${row.id}`} className="space-y-1 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-zinc-100">
                  #{row.operationOrder} - {row.id} ({row.source})
                </span>
                <Badge tone={toneByKind[row.kind]}>{row.kind}</Badge>
              </div>
              <div className="flex flex-wrap gap-4 text-zinc-300">
                {row.soldAmount ? <span>Sold: {row.soldAmount}</span> : null}
                {row.boughtAmount ? <span>Bought: {row.boughtAmount}</span> : null}
                {row.offerAmount ? <span>Offer amount: {row.offerAmount}</span> : null}
                {row.ledgerSeq ? <span>Ledger: {row.ledgerSeq}</span> : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
