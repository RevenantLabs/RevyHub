"use client";

import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { CopyableValue } from "@/core/ui/CopyableValue";
import { DataList } from "@/core/ui/DataList";
import { Field } from "@/core/ui/Field";
import { Select } from "@/core/ui/Input";
import { StatusMessage } from "@/core/ui/StatusMessage";
import {
  FootprintCoverageDiff,
  type FootprintDiffItem,
} from "@/features/ttl-extension-cost-comparator/components/FootprintCoverageDiff";
import { TtlCostComparison } from "@/features/ttl-extension-cost-comparator/components/TtlCostComparison";
import {
  copy,
  filterLabels,
} from "@/features/ttl-extension-cost-comparator/copy";
import type {
  FootprintFilter,
  TtlCostComparisonResult,
} from "@/features/ttl-extension-cost-comparator/types";

export function TtlExtensionCostComparatorResult({
  result,
  filter,
  onFilterChange,
  visibleFootprintItems,
}: {
  result: TtlCostComparisonResult;
  filter: FootprintFilter;
  onFilterChange: (next: FootprintFilter) => void;
  visibleFootprintItems: readonly FootprintDiffItem[];
}) {
  return (
    <div className="space-y-5">
      <Card>
        <CardHeader>
          <CardTitle>{copy.resultTitle}</CardTitle>
        </CardHeader>
        <DataList
          items={[
            {
              label: "Baseline extendTo ledgers",
              value: String(result.baselineTargetLedgers),
            },
            {
              label: "Candidate extendTo ledgers",
              value: String(result.candidateTargetLedgers),
            },
            {
              label: "Target ledger delta",
              value: result.identicalTarget
                ? "Identical target (0)"
                : `${result.targetDeltaLedgers > 0 ? "+" : ""}${result.targetDeltaLedgers}`,
            },
            {
              label: "Added / Missing / Shared keys",
              value: `${result.footprintDiff.addedKeys.length} / ${result.footprintDiff.missingKeys.length} / ${result.footprintDiff.sharedKeys.length}`,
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

      {result.evidenceGaps.length > 0 ? (
        <StatusMessage
          type="warning"
          title={copy.gapsTitle}
          description={result.evidenceGaps.join(" ")}
        />
      ) : null}

      <TtlCostComparison metrics={result.metricDiffs} />

      <Field label={copy.filterLabel}>
        {({ inputId }) => (
          <Select
            id={inputId}
            value={filter}
            onChange={(e) => onFilterChange(e.target.value as FootprintFilter)}
          >
            {(["all", "added", "missing", "shared"] as const).map((option) => (
              <option key={option} value={option}>
                {filterLabels[option]}
              </option>
            ))}
          </Select>
        )}
      </Field>

      <FootprintCoverageDiff items={visibleFootprintItems} />
    </div>
  );
}
