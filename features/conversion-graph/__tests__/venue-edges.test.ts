import { describe, expect, it } from "vitest";
import { parseAssetLabel } from "@/features/conversion-graph/lib/asset-identity";
import { parseSnapshotObject, rootProvenance } from "@/features/conversion-graph/lib/snapshot-parse";
import { buildVenueEdges } from "@/features/conversion-graph/lib/venue-edges";
import { containsSecretSeed } from "@/features/conversion-graph/lib/secret-scan";
import { MAX_SNAPSHOT_CHARS } from "@/features/conversion-graph/lib/limits";
import {
  emptyBookSnapshot,
  sampleSnapshot,
  secretSeed,
  usdcAKey,
  usdcBKey,
  usdcIssuerA,
  usdcIssuerB
} from "@/features/conversion-graph/fixtures/conversionGraph.fixture";

function edgesOf(snapshot: unknown) {
  const parsed = parseSnapshotObject(snapshot);
  expect(parsed.ok).toBe(true);
  if (!parsed.ok) throw new Error("snapshot");
  const built = buildVenueEdges(parsed.value, rootProvenance(parsed.value));
  expect(built.ok).toBe(true);
  if (!built.ok) throw new Error("edges");
  return built.value;
}

describe("venue edges", () => {
  it("keeps native identity distinct from credit assets", () => {
    const native = parseAssetLabel("native");
    const xlm = parseAssetLabel("XLM");
    expect(native.ok && native.value.key).toBe("native");
    expect(xlm.ok && xlm.value.key).toBe("native");
  });

  it("treats the same code on two issuers as two assets", () => {
    const a = parseAssetLabel(`USDC:${usdcIssuerA}`);
    const b = parseAssetLabel(`USDC:${usdcIssuerB}`);
    expect(a.ok && a.value.key).toBe(usdcAKey);
    expect(b.ok && b.value.key).toBe(usdcBKey);
    expect(a.ok && b.ok && a.value.key === b.value.key).toBe(false);
  });

  it("builds directed order-book edges and bidirectional pool edges", () => {
    const report = edgesOf(sampleSnapshot);
    const book = report.edges.find((edge) => edge.venueId === "ob-xlm-usdc-a");
    expect(book?.from.key).toBe("native");
    expect(book?.to.key).toBe(usdcAKey);
    expect(book?.venueKind).toBe("order_book");
    expect(book?.provenance.snapshotId).toBe("snap-ob-xlm-usdc-a");

    const poolForward = report.edges.find(
      (edge) => edge.venueId === "pool-usdc-a-eurc" && edge.from.key === usdcAKey
    );
    const poolBack = report.edges.find(
      (edge) => edge.venueId === "pool-usdc-a-eurc" && edge.from.key !== usdcAKey
    );
    expect(poolForward).toBeTruthy();
    expect(poolBack).toBeTruthy();
  });

  it("keeps parallel venues distinct", () => {
    const report = edgesOf(sampleSnapshot);
    const parallel = report.edges.filter(
      (edge) => edge.from.key === "native" && edge.to.key === usdcAKey
    );
    expect(parallel.map((edge) => edge.venueId).sort()).toEqual(["ob-xlm-usdc-a", "ob-xlm-usdc-b"]);
  });

  it("excludes empty books without inventing a conversion", () => {
    const report = edgesOf(emptyBookSnapshot);
    expect(report.edges).toHaveLength(0);
    expect(report.exclusions[0]?.reason).toBe("empty_book");
  });

  it("rejects a malformed venue with a row reference", () => {
    const parsed = parseSnapshotObject({
      orderBooks: [{ id: "bad", selling: "native", buying: { code: "USDC", issuer: "GNOPE" } }],
      pools: []
    });
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const built = buildVenueEdges(parsed.value, rootProvenance(parsed.value));
    expect(built.ok).toBe(false);
    if (built.ok) return;
    expect(built.code).toBe("invalid_venue");
    expect(built.detail?.field).toBe("orderBooks[0].buying");
    expect(built.detail?.row).toBe(0);
  });

  it("rejects secret seeds before identity checks", () => {
    expect(containsSecretSeed(secretSeed)).toBe(true);
    const parsed = parseAssetLabel(secretSeed);
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.code).toBe("secret_key");
  });

  it("documents the snapshot character bound", () => {
    expect(MAX_SNAPSHOT_CHARS).toBeGreaterThan(1000);
  });
});
