import { Badge } from "@/core/ui/Badge";
import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { copy } from "@/features/metadata-history/copy";
import { formatFieldValue, formatPresence } from "@/features/metadata-history/lib/format";
import type { NormalizedSnapshot } from "@/features/metadata-history/types";
import { TRACKED_FIELDS } from "@/features/metadata-history/types";

function matchTone(kind: NormalizedSnapshot["match"]["kind"]) {
  if (kind === "unique") return "success" as const;
  if (kind === "ambiguous") return "warning" as const;
  return "muted" as const;
}

function matchLabel(kind: NormalizedSnapshot["match"]["kind"]) {
  if (kind === "unique") return copy.matchUnique;
  if (kind === "ambiguous") return copy.matchAmbiguous;
  return copy.matchAbsent;
}

/** First-step inspection of normalized inputs and exclusions. */
export function CurrencySnapshotsView({ snapshots }: { snapshots: NormalizedSnapshot[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.snapshotsTitle}</CardTitle>
      </CardHeader>
      <div className="space-y-4">
        {snapshots.map((snapshot) => (
          <section
            key={snapshot.id}
            aria-labelledby={`snapshot-${snapshot.id}`}
            className="rounded-md border border-[#e3ebf5] p-3"
          >
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <h3 id={`snapshot-${snapshot.id}`} className="text-sm font-bold text-[#172033]">
                {copy.snapshotDate}: {snapshot.exportedAt}
              </h3>
              <Badge tone={matchTone(snapshot.match.kind)}>{matchLabel(snapshot.match.kind)}</Badge>
            </div>

            {snapshot.match.declarations.map((declaration) => (
              <dl
                key={`${snapshot.id}-${declaration.declarationIndex}`}
                className="mb-2 grid gap-1 text-sm sm:grid-cols-2"
              >
                <div>
                  <dt className="font-bold text-[#4e5c73]">{copy.declarationLabel}</dt>
                  <dd>
                    #{declaration.declarationIndex} · line {declaration.headerLine}
                  </dd>
                </div>
                {TRACKED_FIELDS.map((field) => (
                  <div key={field}>
                    <dt className="font-bold text-[#4e5c73]">
                      {field} ({formatPresence(declaration.fields[field].presence)})
                    </dt>
                    <dd className="break-all">{formatFieldValue(declaration.fields[field])}</dd>
                  </div>
                ))}
              </dl>
            ))}

            <p className="text-xs font-bold uppercase tracking-wide text-[#68758a]">{copy.exclusionsLabel}</p>
            {snapshot.exclusions.length === 0 ? (
              <p className="text-sm text-[#4e5c73]">{copy.noExclusions}</p>
            ) : (
              <ul className="list-disc pl-5 text-sm text-[#4e5c73]">
                {snapshot.exclusions.map((exclusion) => (
                  <li key={`${snapshot.id}-ex-${exclusion.declarationIndex}`}>
                    #{exclusion.declarationIndex} line {exclusion.headerLine}: {exclusion.reason} (
                    {exclusion.code ?? "missing"} / {exclusion.issuer ?? "missing"})
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </Card>
  );
}
