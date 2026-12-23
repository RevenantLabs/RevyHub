"use client";

import { copy } from "@/features/metadata-history/copy";
import { formatFieldLabel, formatRevisionKind } from "@/features/metadata-history/lib/format";
import type { FieldRevision } from "@/features/metadata-history/types";
import type { KeyboardEvent } from "react";

export function SummaryView({
  revisions,
  selectedId,
  onSelect,
  onKeyDown
}: {
  revisions: FieldRevision[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
}) {
  const changed = revisions.filter((revision) => revision.kind !== "unchanged");
  const items = changed.length > 0 ? changed : revisions;

  return (
    <div className="space-y-2">
      <h3 id="metadata-history-summary-label" className="text-sm font-bold text-[#172033]">
        {copy.summaryTitle}
      </h3>
      <p className="text-xs leading-5 text-[#68758a]">{copy.keyboardHint}</p>
      <ul
        id="metadata-history-summary"
        role="listbox"
        tabIndex={0}
        aria-labelledby="metadata-history-summary-label"
        aria-activedescendant={selectedId ? `finding-${selectedId}` : undefined}
        onKeyDown={onKeyDown}
        className="max-h-80 space-y-1 overflow-auto rounded-md border border-[#c7d6e8] p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7]"
      >
        {items.map((revision) => {
          const selected = revision.id === selectedId;
          return (
            <li key={revision.id} role="none">
              <button
                id={`finding-${revision.id}`}
                type="button"
                role="option"
                aria-selected={selected}
                tabIndex={-1}
                onClick={() => onSelect(revision.id)}
                className={`w-full rounded-md px-3 py-2 text-left text-sm ${
                  selected ? "bg-[#d9f4ff] font-bold" : "bg-white/70"
                }`}
              >
                {formatFieldLabel(revision.field)} · {formatRevisionKind(revision.kind)} ·{" "}
                {revision.fromSnapshotId} → {revision.toSnapshotId}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
