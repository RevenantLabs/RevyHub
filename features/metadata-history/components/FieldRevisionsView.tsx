"use client";

import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { FieldRevisionsBoard } from "@/features/metadata-history/components/FieldRevisionsBoard";
import { copy } from "@/features/metadata-history/copy";
import type { FieldRevision } from "@/features/metadata-history/types";

/** Derived field history with links back to the source snapshots. */
export function FieldRevisionsView({ revisions }: { revisions: FieldRevision[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.revisionsTitle}</CardTitle>
      </CardHeader>
      <FieldRevisionsBoard revisions={revisions} />
    </Card>
  );
}
