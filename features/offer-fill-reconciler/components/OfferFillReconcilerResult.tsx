"use client";

import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { CopyableValue } from "@/core/ui/CopyableValue";
import { DataList } from "@/core/ui/DataList";
import { Field } from "@/core/ui/Field";
import { Select } from "@/core/ui/Input";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { FillCoverageSummary } from "@/features/offer-fill-reconciler/components/FillCoverageSummary";
import { OfferEvidenceTimeline } from "@/features/offer-fill-reconciler/components/OfferEvidenceTimeline";
import { copy, filterLabels } from "@/features/offer-fill-reconciler/copy";
import type {
  OfferEvidenceFilter,
  OfferReconciliationResult,
  RawOfferRecord,
} from "@/features/offer-fill-reconciler/types";

export function OfferFillReconcilerResult({
  result,
  filter,
  onFilterChange,
  visibleTimeline,
}: {
  result: OfferReconciliationResult;
  filter: OfferEvidenceFilter;
  onFilterChange: (next: OfferEvidenceFilter) => void;
  visibleTimeline: readonly RawOfferRecord[];
}) {
  const issueNotes = [
    ...result.contradictions.map((c) => `${c.recordId}: ${c.reason}`),
    ...result.evidenceGaps,
  ];

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader>
          <CardTitle>{copy.resultTitle}</CardTitle>
        </CardHeader>
        <DataList
          items={[
            { label: "Offer ID", value: result.offerId },
            { label: "Selling asset", value: result.sellingAsset },
            { label: "Buying asset", value: result.buyingAsset },
            { label: "Edits observed", value: String(result.editCount) },
            {
              label: "Removal effect seen",
              value: result.removalObserved ? "Yes" : "No",
            },
          ]}
        />
        <div className="mt-4">
          <CopyableValue
            label={copy.copySummaryLabel}
            value={JSON.stringify(result, null, 2)}
          />
        </div>
      </Card>

      <FillCoverageSummary result={result} />

      {issueNotes.length > 0 ? (
        <StatusMessage
          type="warning"
          title={copy.gapsTitle}
          description={issueNotes.join(" ")}
        />
      ) : null}

      <Field label={copy.filterLabel}>
        {({ inputId }) => (
          <Select
            id={inputId}
            value={filter}
            onChange={(e) =>
              onFilterChange(e.target.value as OfferEvidenceFilter)
            }
          >
            {(["all", "fills", "edits_removals"] as const).map((option) => (
              <option key={option} value={option}>
                {filterLabels[option]}
              </option>
            ))}
          </Select>
        )}
      </Field>

      <OfferEvidenceTimeline rows={visibleTimeline} />
    </div>
  );
}
