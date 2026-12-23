import { truncateMiddle } from "@/core/lib/strings";
import type {
  AssetIdentity,
  CandidateRoute,
  ConversionGraphErrorCode,
  Provenance,
  ValidationDetail,
  VenueEdge
} from "@/features/conversion-graph/types";

export function formatAsset(asset: AssetIdentity): string {
  if (asset.kind === "native") return "XLM (native)";
  return `${asset.code}:${truncateMiddle(asset.issuer ?? "", 4)}`;
}

export function formatAssetKey(key: string): string {
  if (key === "native") return "XLM (native)";
  const split = key.indexOf(":");
  if (split < 0) return key;
  return `${key.slice(0, split)}:${truncateMiddle(key.slice(split + 1), 4)}`;
}

export function formatProvenance(provenance: Provenance): string {
  const parts = [
    provenance.snapshotId ? `snapshot ${provenance.snapshotId}` : "snapshot missing",
    provenance.ledger ? `ledger ${provenance.ledger}` : null,
    provenance.capturedAt ? provenance.capturedAt : null,
    provenance.network ? provenance.network : null
  ].filter(Boolean);
  return parts.join(" · ");
}

export function formatVenue(edge: VenueEdge): string {
  const kind = edge.venueKind === "pool" ? "pool" : "order book";
  return `${kind} ${edge.venueId}`;
}

export function formatRoute(route: CandidateRoute): string {
  return route.hops.map((hop) => `${formatAssetKey(hop.fromKey)} → ${hop.venueId}`).join(" → ") +
    (route.hops.length ? ` → ${formatAssetKey(route.hops[route.hops.length - 1].toKey)}` : "");
}

export function formatValidationDetail(detail: ValidationDetail | undefined): string | null {
  if (!detail) return null;
  if (detail.row !== undefined && detail.collection) {
    return `${detail.collection} row ${detail.row + 1} (${detail.field})`;
  }
  return detail.field;
}

export function fieldForError(code: ConversionGraphErrorCode): keyof {
  snapshot: string;
  hopLimit: string;
  source: string;
  destination: string;
} | null {
  switch (code) {
    case "empty_hop_limit":
    case "invalid_hop_limit":
      return "hopLimit";
    case "empty_source":
    case "invalid_source":
      return "source";
    case "empty_destination":
    case "invalid_destination":
      return "destination";
    case "empty_snapshot":
    case "input_too_large":
    case "file_too_large":
    case "secret_key":
    case "invalid_json":
    case "invalid_snapshot":
    case "invalid_network":
    case "invalid_venue":
      return "snapshot";
    default:
      return null;
  }
}
