"use client";

import { copy } from "@/features/metadata-history/copy";
import {
  formatFieldLabel,
  formatFieldValue,
  formatRevisionKind
} from "@/features/metadata-history/lib/format";
import type { FieldRevision } from "@/features/metadata-history/types";
import type { KeyboardEvent } from "react";

export function RevisionDetail({
  revision,
  onKeyDown
}: {
  revision: FieldRevision | null;
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
}) {
  return (
    <section
      aria-labelledby="metadata-history-detail-label"
      tabIndex={0}
      onKeyDown={onKeyDown}
      className="rounded-md border border-[#c7d6e8] p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7]"
    >
      <h3 id="metadata-history-detail-label" className="text-sm font-bold text-[#172033]">
        {copy.detailTitle}
      </h3>
      {revision ? (
        <dl className="mt-2 space-y-2 text-sm">
          <div>
            <dt className="font-bold text-[#4e5c73]">{copy.fieldColumn}</dt>
            <dd>{formatFieldLabel(revision.field)}</dd>
          </div>
          <div>
            <dt className="font-bold text-[#4e5c73]">{copy.changeColumn}</dt>
            <dd>{formatRevisionKind(revision.kind)}</dd>
          </div>
          <div>
            <dt className="font-bold text-[#4e5c73]">{copy.fromColumn}</dt>
            <dd>
              {revision.fromSnapshotId}: {formatFieldValue(revision.previous)}
            </dd>
          </div>
          <div>
            <dt className="font-bold text-[#4e5c73]">{copy.toColumn}</dt>
            <dd>
              {revision.toSnapshotId}: {formatFieldValue(revision.next)}
            </dd>
          </div>
          <div>
            <dt className="font-bold text-[#4e5c73]">{copy.sourceLink}</dt>
            <dd>
              <a href={`#snapshot-${revision.fromSnapshotId}`} className="underline">
                {revision.fromSnapshotId}
                {revision.fromDeclarationIndex !== null ? ` #${revision.fromDeclarationIndex}` : ""}
              </a>
              {" · "}
              <a href={`#snapshot-${revision.toSnapshotId}`} className="underline">
                {revision.toSnapshotId}
                {revision.toDeclarationIndex !== null ? ` #${revision.toDeclarationIndex}` : ""}
              </a>
            </dd>
          </div>
        </dl>
      ) : (
        <p className="mt-2 text-sm text-[#4e5c73]">{copy.emptyResultDescription}</p>
      )}
    </section>
  );
}
