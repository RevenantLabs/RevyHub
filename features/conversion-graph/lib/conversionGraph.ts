import { isErr, ok, type Result } from "@/core/result/result";
import { listBoundedRoutes } from "@/features/conversion-graph/lib/bounded-routes";
import { buildVenueEdges } from "@/features/conversion-graph/lib/venue-edges";
import type {
  ConversionGraphErrorCode,
  ConversionGraphInput,
  ConversionGraphResult,
  EmptyReason,
  ValidationDetail
} from "@/features/conversion-graph/types";

function emptyReason(args: {
  edgeCount: number;
  routeCount: number;
  disconnected: boolean;
  hopLimit: number;
  longerPathExists: boolean;
}): EmptyReason {
  if (args.routeCount > 0) return "none";
  if (args.edgeCount === 0) return "no_edges";
  if (args.disconnected) return "disconnected";
  if (args.longerPathExists || args.hopLimit >= 1) return args.longerPathExists ? "hop_limit" : "no_path";
  return "no_path";
}

/** Core offline analysis. Expected failures return a Result, never a throw. */
export function runConversionGraph(
  input: ConversionGraphInput
): Result<ConversionGraphResult, ConversionGraphErrorCode, ValidationDetail> {
  const built = buildVenueEdges(input.snapshot, input.rootProvenance);
  if (isErr(built)) {
    return { ok: false, code: built.code, detail: built.detail };
  }

  const bounded = listBoundedRoutes(
    built.value.edges,
    input.source,
    input.destination,
    input.hopLimit
  );

  const longer =
    bounded.routes.length === 0
      ? listBoundedRoutes(built.value.edges, input.source, input.destination, input.hopLimit + 3)
          .routes.length > 0
      : false;

  const sourceReachable = bounded.components.some((component) =>
    component.assetKeys.includes(input.source.key)
  );
  const destReachable = bounded.components.some((component) =>
    component.assetKeys.includes(input.destination.key)
  );
  const pairDisconnected =
    built.value.edges.length > 0 &&
    (!sourceReachable ||
      !destReachable ||
      bounded.components.find((component) => component.assetKeys.includes(input.source.key))?.id !==
        bounded.components.find((component) => component.assetKeys.includes(input.destination.key))
          ?.id);

  return ok({
    network: input.snapshot.network,
    snapshotId: input.snapshot.snapshotId,
    source: input.source,
    destination: input.destination,
    hopLimit: input.hopLimit,
    assets: built.value.assets,
    edges: built.value.edges,
    exclusions: built.value.exclusions,
    routes: bounded.routes,
    truncated: bounded.truncated,
    components: bounded.components,
    disconnected: bounded.components.length > 1 || pairDisconnected,
    incompleteEvidence: built.value.incompleteEvidence,
    emptyReason: emptyReason({
      edgeCount: built.value.edges.length,
      routeCount: bounded.routes.length,
      disconnected: pairDisconnected,
      hopLimit: input.hopLimit,
      longerPathExists: longer
    }),
    connectivityOnly: true
  });
}
