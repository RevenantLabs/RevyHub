import { copy, exclusionCopy } from "@/features/conversion-graph/copy";
import { formatAsset, formatProvenance, formatVenue } from "@/features/conversion-graph/lib/format";
import type { Exclusion, VenueEdge } from "@/features/conversion-graph/types";

export function VenueEdgesView({
  edges,
  exclusions
}: {
  edges: VenueEdge[];
  exclusions: Exclusion[];
}) {
  return (
    <section aria-labelledby="venue-edges-heading" className="space-y-3">
      <h3 id="venue-edges-heading" className="text-base font-bold text-[#172033]">
        {copy.edgesTitle}
      </h3>
      <p className="text-sm leading-6 text-[#4e5c73]">{copy.connectivityNotice}</p>
      <ul className="space-y-2">
        {edges.map((edge) => (
          <li key={edge.id}>
            <details id={`edge-${edge.id}`} className="rounded-md border border-[#c7d6e8] bg-white/70 p-3">
              <summary className="cursor-pointer text-sm font-bold text-[#172033] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7]">
                {formatAsset(edge.from)} → {formatAsset(edge.to)} · {formatVenue(edge)}
              </summary>
              <dl className="mt-2 space-y-1 text-xs text-[#4e5c73]">
                <div>
                  <dt className="font-bold">From</dt>
                  <dd className="break-all font-mono">{edge.from.key}</dd>
                </div>
                <div>
                  <dt className="font-bold">To</dt>
                  <dd className="break-all font-mono">{edge.to.key}</dd>
                </div>
                <div>
                  <dt className="font-bold">Venue</dt>
                  <dd>
                    {edge.venueKind} {edge.venueId}
                  </dd>
                </div>
                <div>
                  <dt className="font-bold">Provenance</dt>
                  <dd>{formatProvenance(edge.provenance)}</dd>
                </div>
              </dl>
            </details>
          </li>
        ))}
      </ul>

      <h3 className="text-base font-bold text-[#172033]">{copy.exclusionsTitle}</h3>
      {exclusions.length === 0 ? (
        <p className="text-sm text-[#4e5c73]">{copy.noExclusions}</p>
      ) : (
        <ul className="space-y-2">
          {exclusions.map((exclusion) => (
            <li key={`${exclusion.row}-${exclusion.reason}`} className="text-sm text-[#4e5c73]">
              {exclusion.field}: {exclusionCopy[exclusion.reason]}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
