import { copy } from "@/features/payout-duplicates/copy";
import { formatChangedFields, formatSource } from "@/features/payout-duplicates/lib/format";
import type { OverlapReview } from "@/features/payout-duplicates/types";

function SourceLine({ path, label }: { path: string; label: string }) {
  return (
    <p className="text-sm text-[#172033]">
      {copy.sourceLink}:{" "}
      <a className="font-mono text-xs underline" href={`#${path}`}>
        {label}
      </a>
    </p>
  );
}

export function BatchOverlapView({ overlap }: { overlap: OverlapReview }) {
  return (
    <div className="space-y-5">
      <p className="text-sm leading-6 text-[#4e5c73]">{copy.neverDeleted}</p>

      <section aria-labelledby="exact-match-title">
        <h3 id="exact-match-title" className="text-base font-bold text-[#172033]">
          {copy.exactMatchTitle}
        </h3>
        {overlap.exactMatches.length === 0 ? (
          <p className="mt-2 text-sm text-[#4e5c73]">{copy.noExactMatches}</p>
        ) : (
          <ul className="mt-2 space-y-3">
            {overlap.exactMatches.map((match) => (
              <li key={`${match.earlier.path}:${match.next.path}`} className="rounded-md border border-[#c7d6e8] p-3">
                <SourceLine path={match.earlier.path} label={formatSource(match.earlier)} />
                <SourceLine path={match.next.path} label={formatSource(match.next)} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="reference-conflict-title">
        <h3 id="reference-conflict-title" className="text-base font-bold text-[#172033]">
          {copy.referenceConflictTitle}
        </h3>
        {overlap.referenceConflicts.length === 0 ? (
          <p className="mt-2 text-sm text-[#4e5c73]">{copy.noReferenceConflicts}</p>
        ) : (
          <ul className="mt-2 space-y-3">
            {overlap.referenceConflicts.map((conflict) => (
              <li
                key={`${conflict.reference}:${conflict.next.path}`}
                className="rounded-md border border-[#c7d6e8] p-3"
              >
                <p className="text-sm font-bold text-[#172033]">{conflict.reference}</p>
                <p className="text-sm text-[#4e5c73]">{formatChangedFields(conflict.changedFields)}</p>
                <SourceLine path={conflict.earlier.path} label={formatSource(conflict.earlier)} />
                <SourceLine path={conflict.next.path} label={formatSource(conflict.next)} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="intentional-repeat-title">
        <h3 id="intentional-repeat-title" className="text-base font-bold text-[#172033]">
          {copy.intentionalRepeatTitle}
        </h3>
        {overlap.intentionalRepeats.length === 0 ? (
          <p className="mt-2 text-sm text-[#4e5c73]">{copy.noIntentionalRepeats}</p>
        ) : (
          <ul className="mt-2 space-y-3">
            {overlap.intentionalRepeats.map((repeat) => (
              <li key={repeat.source.path} className="rounded-md border border-[#c7d6e8] p-3">
                <p className="text-sm text-[#172033]">
                  {copy.occurrenceLabel}: {repeat.occurrenceInBatch}
                </p>
                <SourceLine path={repeat.source.path} label={formatSource(repeat.source)} />
                {repeat.pairedEarlier ? (
                  <SourceLine
                    path={repeat.pairedEarlier.path}
                    label={formatSource(repeat.pairedEarlier)}
                  />
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="unmatched-earlier-title">
        <h3 id="unmatched-earlier-title" className="text-base font-bold text-[#172033]">
          {copy.unmatchedEarlierTitle}
        </h3>
        {overlap.unmatchedEarlier.length === 0 ? (
          <p className="mt-2 text-sm text-[#4e5c73]">{copy.noUnmatchedEarlier}</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {overlap.unmatchedEarlier.map((row) => (
              <li key={row.source.path}>
                <SourceLine path={row.source.path} label={formatSource(row.source)} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="unmatched-next-title">
        <h3 id="unmatched-next-title" className="text-base font-bold text-[#172033]">
          {copy.unmatchedNextTitle}
        </h3>
        {overlap.unmatchedNext.length === 0 ? (
          <p className="mt-2 text-sm text-[#4e5c73]">{copy.noUnmatchedNext}</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {overlap.unmatchedNext.map((row) => (
              <li key={row.source.path}>
                <SourceLine path={row.source.path} label={formatSource(row.source)} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <ul className="space-y-2">
        {overlap.annotatedRows.map((row) => (
          <li key={row.fingerprint.source.path} id={row.fingerprint.source.path} className="text-xs text-[#4e5c73]">
            {formatSource(row.fingerprint.source)} · {copy.overlapNames[row.status]}
          </li>
        ))}
      </ul>
    </div>
  );
}
