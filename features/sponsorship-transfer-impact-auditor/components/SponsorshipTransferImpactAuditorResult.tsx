"use client";

import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { CopyableValue } from "@/core/ui/CopyableValue";
import { DataList } from "@/core/ui/DataList";
import { Field } from "@/core/ui/Field";
import { Select } from "@/core/ui/Input";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { ReserveImpactTotals } from "@/features/sponsorship-transfer-impact-auditor/components/ReserveImpactTotals";
import { SponsorshipChangeRows } from "@/features/sponsorship-transfer-impact-auditor/components/SponsorshipChangeRows";
import {
  copy,
  filterLabels,
} from "@/features/sponsorship-transfer-impact-auditor/copy";
import type {
  SponsorshipChangeFilter,
  SponsorshipChangeRow,
  SponsorshipTransferAuditResult,
} from "@/features/sponsorship-transfer-impact-auditor/types";

export function SponsorshipTransferImpactAuditorResult({
  result,
  filter,
  onFilterChange,
  visibleChanges,
}: {
  result: SponsorshipTransferAuditResult;
  filter: SponsorshipChangeFilter;
  onFilterChange: (next: SponsorshipChangeFilter) => void;
  visibleChanges: readonly SponsorshipChangeRow[];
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
              label: "Before ledger sequence",
              value: result.beforeLedgerSeq ?? "Unavailable",
            },
            {
              label: "After ledger sequence",
              value: result.afterLedgerSeq ?? "Unavailable",
            },
            {
              label: "Supplied base reserve",
              value: `${result.baseReserveXlm} XLM (${result.baseReserveStroops} stroops)`,
            },
            {
              label: "Created / Removed / Reassigned",
              value: `${result.totals.createdCount} / ${result.totals.removedCount} / ${result.totals.reassignedCount}`,
            },
          ]}
        />
        <div className="mt-4">
          <CopyableValue
            label={copy.summaryCopyLabel}
            value={JSON.stringify(
              {
                beforeLedgerSeq: result.beforeLedgerSeq,
                afterLedgerSeq: result.afterLedgerSeq,
                baseReserveXlm: result.baseReserveXlm,
                accountImpacts: result.accountImpacts,
                evidenceGaps: result.evidenceGaps,
              },
              null,
              2,
            )}
          />
        </div>
      </Card>

      {result.evidenceGaps.length > 0 ? (
        <StatusMessage
          type="warning"
          title={copy.gapsTitle}
          description={result.evidenceGaps.map((g) => g.detail).join(" ")}
        />
      ) : null}

      <ReserveImpactTotals impacts={result.accountImpacts} />

      <Field label={copy.filterLabel}>
        {({ inputId }) => (
          <Select
            id={inputId}
            value={filter}
            onChange={(event) =>
              onFilterChange(event.target.value as SponsorshipChangeFilter)
            }
          >
            {(
              ["changed", "created", "removed", "reassigned", "all"] as const
            ).map((option) => (
              <option key={option} value={option}>
                {filterLabels[option]}
              </option>
            ))}
          </Select>
        )}
      </Field>

      <SponsorshipChangeRows rows={visibleChanges} />
    </div>
  );
}
