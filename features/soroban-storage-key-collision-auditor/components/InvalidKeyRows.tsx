"use client";

import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { copy } from "@/features/soroban-storage-key-collision-auditor/copy";
import type { InvalidStorageKeyRow } from "@/features/soroban-storage-key-collision-auditor/types";

export function InvalidKeyRows({
  rows,
}: {
  rows: readonly InvalidStorageKeyRow[];
}) {
  if (rows.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.invalidTitle}</CardTitle>
      </CardHeader>
      <ul className="divide-y divide-zinc-800 text-xs">
        {rows.map((row) => (
          <li key={`${row.rowIndex}-${row.rowId}`} className="space-y-1 py-2.5">
            <p className="font-mono text-rose-300">
              Row #{row.rowIndex} ({row.rowId}) - {row.errorCode}
            </p>
            <p className="text-zinc-300">{row.reason}</p>
          </li>
        ))}
      </ul>
    </Card>
  );
}
