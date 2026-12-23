import { isErr, ok, type Result } from "@/core/result/result";
import { parseAssetIdentity } from "@/features/conversion-graph/lib/asset-identity";
import {
  asVenueRecord,
  bookIsEmpty,
  ledgerLooksValid,
  venueIdOf,
  venueProvenance
} from "@/features/conversion-graph/lib/snapshot-parse";
import type {
  AssetIdentity,
  ConversionGraphErrorCode,
  Exclusion,
  ParsedSnapshot,
  Provenance,
  ValidationDetail,
  VenueEdge
} from "@/features/conversion-graph/types";

export interface VenueEdgeReport {
  assets: AssetIdentity[];
  edges: VenueEdge[];
  exclusions: Exclusion[];
  incompleteEvidence: string[];
}

function rememberAsset(map: Map<string, AssetIdentity>, asset: AssetIdentity) {
  if (!map.has(asset.key)) map.set(asset.key, asset);
}

function edgeId(venueKind: VenueEdge["venueKind"], venueId: string, from: string, to: string) {
  return `${venueKind}:${venueId}:${from}->${to}`;
}

function fail(
  code: ConversionGraphErrorCode,
  detail: ValidationDetail
): Result<never, ConversionGraphErrorCode, ValidationDetail> {
  return { ok: false, code, detail };
}

/**
 * Construct directed conversion edges from order book and pool snapshots.
 *
 * Order books contribute a single selling→buying edge. Pools contribute both
 * directions. Parallel venues stay distinct even when they share a pair.
 * Issuers stay in the asset key, so USDC from two issuers never collapse.
 */
export function buildVenueEdges(
  snapshot: ParsedSnapshot,
  root: Provenance
): Result<VenueEdgeReport, ConversionGraphErrorCode, ValidationDetail> {
  const assets = new Map<string, AssetIdentity>();
  const edges: VenueEdge[] = [];
  const exclusions: Exclusion[] = [];
  const incompleteEvidence: string[] = [];
  const seenLedgers = new Set<string>();
  if (root.ledger) seenLedgers.add(root.ledger);

  for (const [index, raw] of snapshot.orderBooks.entries()) {
    const rowPath = `orderBooks[${index}]`;
    const row = asVenueRecord(raw);
    if (!row) return fail("invalid_venue", { field: rowPath, row: index, collection: "orderBooks" });
    if (!ledgerLooksValid(row.ledger)) {
      return fail("invalid_venue", { field: `${rowPath}.ledger`, row: index, collection: "orderBooks" });
    }

    const venueId = venueIdOf(row);
    if (!venueId) {
      exclusions.push({ row: rowPath, field: `${rowPath}.id`, reason: "missing_id" });
      continue;
    }

    const selling = parseAssetIdentity(row.selling);
    if (isErr(selling)) {
      return fail(selling.code === "secret_key" ? "secret_key" : "invalid_venue", {
        field: `${rowPath}.selling`,
        row: index,
        collection: "orderBooks"
      });
    }
    const buying = parseAssetIdentity(row.buying);
    if (isErr(buying)) {
      return fail(buying.code === "secret_key" ? "secret_key" : "invalid_venue", {
        field: `${rowPath}.buying`,
        row: index,
        collection: "orderBooks"
      });
    }

    if (bookIsEmpty(row)) {
      exclusions.push({ row: rowPath, field: rowPath, reason: "empty_book" });
      continue;
    }

    if (selling.value.key === buying.value.key) {
      exclusions.push({ row: rowPath, field: rowPath, reason: "self_conversion" });
      continue;
    }

    const provenance = venueProvenance(row, root);
    if (!provenance.snapshotId) {
      incompleteEvidence.push(`${rowPath} has no snapshot id on the venue or the root snapshot.`);
    }
    if (provenance.ledger) seenLedgers.add(provenance.ledger);
    if (!Array.isArray(row.bids) && !Array.isArray(row.asks)) {
      incompleteEvidence.push(
        `${rowPath} (${venueId}) names a pair without bid or ask rows; connectivity only.`
      );
    }

    rememberAsset(assets, selling.value);
    rememberAsset(assets, buying.value);
    edges.push({
      id: edgeId("order_book", venueId, selling.value.key, buying.value.key),
      from: selling.value,
      to: buying.value,
      venueKind: "order_book",
      venueId,
      provenance
    });
  }

  for (const [index, raw] of snapshot.pools.entries()) {
    const rowPath = `pools[${index}]`;
    const row = asVenueRecord(raw);
    if (!row) return fail("invalid_venue", { field: rowPath, row: index, collection: "pools" });
    if (!ledgerLooksValid(row.ledger)) {
      return fail("invalid_venue", { field: `${rowPath}.ledger`, row: index, collection: "pools" });
    }

    const venueId = venueIdOf(row);
    if (!venueId) {
      exclusions.push({ row: rowPath, field: `${rowPath}.id`, reason: "missing_id" });
      continue;
    }

    const assetA = parseAssetIdentity(row.assetA ?? row.reserveA);
    if (isErr(assetA)) {
      return fail(assetA.code === "secret_key" ? "secret_key" : "invalid_venue", {
        field: `${rowPath}.assetA`,
        row: index,
        collection: "pools"
      });
    }
    const assetB = parseAssetIdentity(row.assetB ?? row.reserveB);
    if (isErr(assetB)) {
      return fail(assetB.code === "secret_key" ? "secret_key" : "invalid_venue", {
        field: `${rowPath}.assetB`,
        row: index,
        collection: "pools"
      });
    }

    if (assetA.value.key === assetB.value.key) {
      exclusions.push({ row: rowPath, field: rowPath, reason: "self_conversion" });
      continue;
    }

    const provenance = venueProvenance(row, root);
    if (!provenance.snapshotId) {
      incompleteEvidence.push(`${rowPath} has no snapshot id on the venue or the root snapshot.`);
    }
    if (provenance.ledger) seenLedgers.add(provenance.ledger);
    if (row.reserves === undefined && row.reserveA === undefined && row.reserveB === undefined) {
      incompleteEvidence.push(
        `${rowPath} (${venueId}) names a pool pair without reserve rows; connectivity only.`
      );
    }

    rememberAsset(assets, assetA.value);
    rememberAsset(assets, assetB.value);
    edges.push({
      id: edgeId("pool", venueId, assetA.value.key, assetB.value.key),
      from: assetA.value,
      to: assetB.value,
      venueKind: "pool",
      venueId,
      provenance
    });
    edges.push({
      id: edgeId("pool", venueId, assetB.value.key, assetA.value.key),
      from: assetB.value,
      to: assetA.value,
      venueKind: "pool",
      venueId,
      provenance
    });
  }

  if (seenLedgers.size > 1) {
    incompleteEvidence.push(
      `Venues cite more than one ledger (${[...seenLedgers].join(", ")}). Treat the graph as mixed-cursor evidence.`
    );
  }

  return ok({
    assets: [...assets.values()].sort((a, b) => a.key.localeCompare(b.key)),
    edges,
    exclusions,
    incompleteEvidence
  });
}
