import { ComponentList } from "@/features/conversion-graph/components/ComponentList";
import { copy } from "@/features/conversion-graph/copy";
import { formatAssetKey, formatRoute } from "@/features/conversion-graph/lib/format";
import type { CandidateRoute, ConversionGraphResult } from "@/features/conversion-graph/types";

function RouteItem({ route }: { route: CandidateRoute }) {
  return (
    <li>
      <details className="rounded-md border border-[#c7d6e8] bg-white/70 p-3">
        <summary className="cursor-pointer text-sm font-bold text-[#172033] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7]">
          {formatRoute(route)} · {copy.hopCount} {route.hopCount}
        </summary>
        <ol className="mt-2 list-decimal space-y-2 pl-5 text-xs text-[#4e5c73]">
          {route.hops.map((hop) => (
            <li key={hop.edgeId}>
              {formatAssetKey(hop.fromKey)} → {formatAssetKey(hop.toKey)} · {copy.sourceData}{" "}
              <a
                href={`#edge-${hop.edgeId}`}
                className="font-bold text-[#146783] underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7]"
              >
                {hop.venueKind} {hop.venueId}
              </a>
              {hop.snapshotId ? ` · snapshot ${hop.snapshotId}` : ""}
            </li>
          ))}
        </ol>
      </details>
    </li>
  );
}

export function BoundedRoutesView({ result }: { result: ConversionGraphResult }) {
  return (
    <section aria-labelledby="bounded-routes-heading" className="space-y-3">
      <h3 id="bounded-routes-heading" className="text-base font-bold text-[#172033]">
        {copy.routesTitle}
      </h3>
      {result.truncated ? (
        <p className="text-sm text-[#9a513f]">{copy.truncatedNotice}</p>
      ) : null}
      {result.routes.length === 0 ? (
        <p className="text-sm text-[#4e5c73]">
          {copy.noRoutes} {copy.emptyReasons[result.emptyReason]}
        </p>
      ) : (
        <ul className="space-y-2">
          {result.routes.map((route) => (
            <RouteItem key={route.id} route={route} />
          ))}
        </ul>
      )}
      <ComponentList components={result.components} disconnected={result.disconnected} />
    </section>
  );
}
