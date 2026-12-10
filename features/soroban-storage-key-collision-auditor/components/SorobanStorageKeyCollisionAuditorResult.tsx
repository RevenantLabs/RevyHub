"use client";

import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { CopyableValue } from "@/core/ui/CopyableValue";
import { DataList } from "@/core/ui/DataList";
import { Field } from "@/core/ui/Field";
import { Select } from "@/core/ui/Input";
import { InvalidKeyRows } from "@/features/soroban-storage-key-collision-auditor/components/InvalidKeyRows";
import { KeyCollisionGroups } from "@/features/soroban-storage-key-collision-auditor/components/KeyCollisionGroups";
import {
  copy,
  filterLabels,
} from "@/features/soroban-storage-key-collision-auditor/copy";
import type {
  CollisionFilter,
  CollisionGroup,
  StorageKeyCollisionResult,
} from "@/features/soroban-storage-key-collision-auditor/types";

export function SorobanStorageKeyCollisionAuditorResult({
  result,
  filter,
  onFilterChange,
  visibleGroups,
}: {
  result: StorageKeyCollisionResult;
  filter: CollisionFilter;
  onFilterChange: (next: CollisionFilter) => void;
  visibleGroups: readonly CollisionGroup[];
}) {
  return (
    <div className="space-y-5">
      <Card>
        <CardHeader>
          <CardTitle>{copy.resultTitle}</CardTitle>
        </CardHeader>
        <DataList
          items={[
            { label: "Total submitted", value: String(result.totalSubmitted) },
            { label: "Valid canonical keys", value: String(result.validCount) },
            { label: "Invalid rows retained", value: String(result.invalidCount) },
            {
              label: "Collision groups",
              value: String(result.collisionGroupCount),
            },
            {
              label: "Unique key groups",
              value: String(result.uniqueGroupCount),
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

      <InvalidKeyRows rows={result.invalidRows} />

      <Field label={copy.filterLabel}>
        {({ inputId }) => (
          <Select
            id={inputId}
            value={filter}
            onChange={(e) => onFilterChange(e.target.value as CollisionFilter)}
          >
            {(["all", "collisions", "unique"] as const).map((option) => (
              <option key={option} value={option}>
                {filterLabels[option]}
              </option>
            ))}
          </Select>
        )}
      </Field>

      <KeyCollisionGroups groups={visibleGroups} />
    </div>
  );
}
