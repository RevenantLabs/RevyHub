"use client";

import { Badge } from "@/core/ui/Badge";
import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { copy } from "@/features/soroban-diagnostic-event-timeline/copy";
import { formatContractIdShort } from "@/features/soroban-diagnostic-event-timeline/lib/format";
import type { DecodedDiagnosticEventRow } from "@/features/soroban-diagnostic-event-timeline/types";

const toneByOrigin = {
  committed_contract_event: "success",
  simulation_diagnostic: "warning",
  diagnostic_event: "info",
  system_event: "muted",
  malformed_entry: "danger",
} as const;

export function DiagnosticEventRows({
  events,
}: {
  events: readonly DecodedDiagnosticEventRow[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.rowsTitle}</CardTitle>
      </CardHeader>
      {events.length === 0 ? (
        <p className="text-sm text-zinc-400">{copy.noMatchingRows}</p>
      ) : (
        <ul className="divide-y divide-zinc-800 text-xs">
          {events.map((row) => (
            <li key={row.sequenceIndex} className="space-y-1 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-zinc-100">
                  #{row.sequenceIndex} - {formatContractIdShort(row.contractId)}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <Badge tone={toneByOrigin[row.originLabel]}>
                    {row.originLabel}
                  </Badge>
                  {row.inSuccessfulContractCall === false ? (
                    <Badge tone="danger">Failed call</Badge>
                  ) : null}
                  {row.depthTruncated ? (
                    <Badge tone="warning">Depth truncated</Badge>
                  ) : null}
                </div>
              </div>
              {row.status === "malformed" ? (
                <p className="text-rose-300">{row.errorDetail}</p>
              ) : (
                <>
                  <p className="font-mono text-zinc-300">
                    Topics: {row.topics.length > 0 ? row.topics.join(" | ") : "(none)"}
                  </p>
                  <p className="font-mono text-zinc-400">
                    Data: {row.dataFormatted}
                  </p>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
