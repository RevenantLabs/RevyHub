import { describe, expect, it } from "vitest";
import { parseConversionGraphInput } from "@/features/conversion-graph/schema";
import { runConversionGraph } from "@/features/conversion-graph/lib/conversionGraph";
import { listBoundedRoutes } from "@/features/conversion-graph/lib/bounded-routes";
import { parseSnapshotObject, rootProvenance } from "@/features/conversion-graph/lib/snapshot-parse";
import { buildVenueEdges } from "@/features/conversion-graph/lib/venue-edges";
import {
  cycleOnlySnapshot,
  eurcKey,
  expectedSampleRouteIds,
  sampleForm,
  usdcAKey,
  usdcBKey,
  usdcIssuerA
} from "@/features/conversion-graph/fixtures/conversionGraph.fixture";
import { nativeAsset } from "@/features/conversion-graph/lib/asset-identity";
import type { VenueEdge } from "@/features/conversion-graph/types";

describe("bounded routes", () => {
  it("lists the annotated sample routes exactly", () => {
    const parsed = parseConversionGraphInput(sampleForm);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const result = runConversionGraph(parsed.value);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.value.routes.map((route) => route.id)).toEqual([...expectedSampleRouteIds]);
    expect(result.value.routes.every((route) => route.hopCount === 2)).toBe(true);
    expect(result.value.truncated).toBe(false);
    expect(result.value.components).toHaveLength(2);
    expect(result.value.disconnected).toBe(true);
    expect(result.value.connectivityOnly).toBe(true);
    expect(result.value.connectivityOnly).toBe(true);
    expect(result.value).not.toHaveProperty("price");
    expect(result.value).not.toHaveProperty("liquidity");
  });

  it("returns an empty hop-limit result rather than a validation error", () => {
    const parsed = parseConversionGraphInput({ ...sampleForm, hopLimit: "1" });
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const result = runConversionGraph(parsed.value);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.routes).toHaveLength(0);
    expect(result.value.emptyReason).toBe("hop_limit");
  });

  it("does not treat USDC on a second issuer as the sample destination path", () => {
    const parsed = parseConversionGraphInput({ ...sampleForm, destination: usdcBKey, hopLimit: "2" });
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const result = runConversionGraph(parsed.value);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.routes).toHaveLength(1);
    expect(result.value.routes[0]?.hops[0]?.toKey).toBe(usdcBKey);
    expect(result.value.routes[0]?.hops.some((hop) => hop.toKey === usdcAKey)).toBe(false);
  });

  it("walks a cycle without repeating assets or looping forever", () => {
    const snapshot = parseSnapshotObject(cycleOnlySnapshot);
    expect(snapshot.ok).toBe(true);
    if (!snapshot.ok) return;
    const built = buildVenueEdges(snapshot.value, rootProvenance(snapshot.value));
    expect(built.ok).toBe(true);
    if (!built.ok) return;

    const dest = parseConversionGraphInput({
      snapshot: JSON.stringify(cycleOnlySnapshot),
      hopLimit: "3",
      source: "native",
      destination: eurcKey
    });
    expect(dest.ok).toBe(true);
    if (!dest.ok) return;
    const paths = listBoundedRoutes(built.value.edges, dest.value.source, dest.value.destination, 3);
    expect(paths.routes).toHaveLength(1);
    expect(paths.routes[0]?.hopCount).toBe(2);
    expect(paths.routes[0]?.hops.map((hop) => hop.toKey)).toEqual([usdcAKey, eurcKey]);

    const cycles = listBoundedRoutes(built.value.edges, nativeAsset(), nativeAsset(), 3);
    expect(cycles.routes).toHaveLength(1);
    expect(cycles.routes[0]?.hopCount).toBe(3);
  });

  it("truncates after the route cap", () => {
    const edges: VenueEdge[] = Array.from({ length: 51 }, (_, index) => ({
      id: `order_book:ob-${index}:native->${usdcAKey}`,
      from: nativeAsset(),
      to: { kind: "credit", code: "USDC", issuer: usdcIssuerA, key: usdcAKey },
      venueKind: "order_book",
      venueId: `ob-${String(index).padStart(2, "0")}`,
      provenance: { snapshotId: "t", capturedAt: null, ledger: null, network: "testnet" }
    }));
    const report = listBoundedRoutes(
      edges,
      nativeAsset(),
      { kind: "credit", code: "USDC", issuer: usdcIssuerA, key: usdcAKey },
      1
    );
    expect(report.routes).toHaveLength(50);
    expect(report.truncated).toBe(true);
  });
});
