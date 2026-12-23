"use client";

import { RevisionDetail } from "@/features/metadata-history/components/RevisionDetail";
import { SummaryView } from "@/features/metadata-history/components/SummaryView";
import { useSummaryDetail } from "@/features/metadata-history/hooks/useSummaryDetail";
import type { FieldRevision } from "@/features/metadata-history/types";

export function FieldRevisionsBoard({ revisions }: { revisions: FieldRevision[] }) {
  const changed = revisions.filter((revision) => revision.kind !== "unchanged");
  const items = changed.length > 0 ? changed : revisions;
  const { selectedId, select, onSummaryKeyDown, onDetailKeyDown } = useSummaryDetail(
    items.map((item) => item.id)
  );
  const selected = items.find((item) => item.id === selectedId) ?? null;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <SummaryView
        revisions={revisions}
        selectedId={selectedId}
        onSelect={select}
        onKeyDown={onSummaryKeyDown}
      />
      <RevisionDetail revision={selected} onKeyDown={onDetailKeyDown} />
    </div>
  );
}
