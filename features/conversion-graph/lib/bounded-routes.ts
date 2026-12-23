import { MAX_ROUTES } from "@/features/conversion-graph/lib/limits";
import type {
  AssetIdentity,
  CandidateRoute,
  GraphComponent,
  RouteHop,
  VenueEdge
} from "@/features/conversion-graph/types";

export interface BoundedRouteReport {
  routes: CandidateRoute[];
  truncated: boolean;
  components: GraphComponent[];
  disconnected: boolean;
}

function adjacency(edges: VenueEdge[]): Map<string, VenueEdge[]> {
  const map = new Map<string, VenueEdge[]>();
  for (const edge of edges) {
    const list = map.get(edge.from.key) ?? [];
    list.push(edge);
    map.set(edge.from.key, list);
  }
  for (const list of map.values()) {
    list.sort((a, b) => a.id.localeCompare(b.id));
  }
  return map;
}

function hopOf(edge: VenueEdge): RouteHop {
  return {
    edgeId: edge.id,
    fromKey: edge.from.key,
    toKey: edge.to.key,
    venueId: edge.venueId,
    venueKind: edge.venueKind,
    snapshotId: edge.provenance.snapshotId
  };
}

function routeId(hops: RouteHop[]): string {
  if (!hops.length) return "";
  const parts = [hops[0].fromKey];
  for (const hop of hops) {
    parts.push(hop.venueId, hop.toKey);
  }
  return parts.join(">");
}

/**
 * Weakly connected components of the directed conversion graph.
 *
 * Direction is ignored here so a one-way order book still groups its two
 * assets. Isolated assets that never appeared on an edge are omitted.
 */
export function findComponents(edges: VenueEdge[]): GraphComponent[] {
  const parent = new Map<string, string>();

  const find = (key: string): string => {
    const current = parent.get(key) ?? key;
    if (current !== key) {
      const root = find(current);
      parent.set(key, root);
      return root;
    }
    parent.set(key, key);
    return key;
  };

  const union = (a: string, b: string) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent.set(ra, rb);
  };

  for (const edge of edges) {
    find(edge.from.key);
    find(edge.to.key);
    union(edge.from.key, edge.to.key);
  }

  const groups = new Map<string, string[]>();
  for (const key of parent.keys()) {
    const root = find(key);
    const list = groups.get(root) ?? [];
    list.push(key);
    groups.set(root, list);
  }

  return [...groups.values()]
    .map((assetKeys) => {
      const sorted = [...assetKeys].sort((a, b) => a.localeCompare(b));
      return { id: sorted[0], assetKeys: sorted };
    })
    .sort((a, b) => a.id.localeCompare(b.id));
}

/**
 * Enumerate simple candidate routes up to `hopLimit`.
 *
 * A simple route never repeats an asset. Cycles are walked at most once and
 * cannot explode the search. Enumeration stops after `MAX_ROUTES` stored
 * paths and then reports truncation.
 */
export function listBoundedRoutes(
  edges: VenueEdge[],
  source: AssetIdentity,
  destination: AssetIdentity,
  hopLimit: number
): BoundedRouteReport {
  const graph = adjacency(edges);
  const components = findComponents(edges);
  const sourceComponent = components.find((component) => component.assetKeys.includes(source.key));
  const destComponent = components.find((component) =>
    component.assetKeys.includes(destination.key)
  );
  const disconnected =
    components.length > 1 ||
    Boolean(sourceComponent && destComponent && sourceComponent.id !== destComponent.id) ||
    !sourceComponent ||
    !destComponent;

  const routes: CandidateRoute[] = [];
  let truncated = false;
  const lookingForCycle = source.key === destination.key;

  const visit = (current: string, hops: RouteHop[], seen: Set<string>) => {
    if (truncated) return;
    if (hops.length >= hopLimit) return;

    for (const edge of graph.get(current) ?? []) {
      const next = edge.to.key;
      const nextHops = [...hops, hopOf(edge)];

      if (lookingForCycle) {
        if (next === source.key && nextHops.length >= 2) {
          if (routes.length >= MAX_ROUTES) {
            truncated = true;
            return;
          }
          routes.push({ id: routeId(nextHops), hops: nextHops, hopCount: nextHops.length });
          continue;
        }
      } else if (next === destination.key) {
        if (routes.length >= MAX_ROUTES) {
          truncated = true;
          return;
        }
        routes.push({ id: routeId(nextHops), hops: nextHops, hopCount: nextHops.length });
        continue;
      }

      if (seen.has(next) || next === destination.key) continue;
      seen.add(next);
      visit(next, nextHops, seen);
      seen.delete(next);
      if (truncated) return;
    }
  };

  const startSeen = new Set<string>([source.key]);
  visit(source.key, [], startSeen);

  return { routes, truncated, components, disconnected };
}
