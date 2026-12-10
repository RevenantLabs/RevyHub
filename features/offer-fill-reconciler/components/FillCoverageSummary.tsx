"use client";

import { Badge } from "@/core/ui/Badge";
import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { DataList } from "@/core/ui/DataList";
import { outcomeLabels } from "@/features/offer-fill-reconciler/copy";
import { formatAmountWithAsset } from "@/features/offer-fill-reconciler/lib/format";
import type { OfferReconciliationResult } from "@/features/offer-fill-reconciler/types";

export function FillCoverageSummary({
  result,
}: {
  result: OfferReconciliationResult;
}) {
  const tone =
    result.outcome === "filled_in_full"
      ? "success"
      : result.outcome === "cancelled_no_fill" ||
          result.outcome === "removed_without_fill_evidence"
        ? "danger"
        : "warning";

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <CardTitle>{outcomeLabels[result.outcome]}</CardTitle>
        <Badge tone={tone}>{result.outcome}</Badge>
      </CardHeader>
      <DataList
        items={[
          {
            label: "Matched trade fills",
            value: String(result.fillCount),
          },
          {
            label: "Total sold (matched selling asset)",
            value: formatAmountWithAsset(
              result.totalSoldStroops,
              result.sellingAsset,
            ),
          },
          {
            label: "Total bought (matched buying asset)",
            value: formatAmountWithAsset(
              result.totalBoughtStroops,
              result.buyingAsset,
            ),
          },
          {
            label: "Remaining committed amount",
            value:
              result.remainingUnexplainedStroops !== null
                ? formatAmountWithAsset(
                    result.remainingUnexplainedStroops,
                    result.sellingAsset,
                  )
                : "Unavailable",
          },
          {
            label: "Deduplicated repeated IDs",
            value: String(result.duplicateIdsDropped.length),
          },
        ]}
      />
    </Card>
  );
}
