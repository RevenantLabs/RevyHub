export type ConversionGraphErrorCode =
  | "empty_snapshot"
  | "empty_hop_limit"
  | "empty_source"
  | "empty_destination"
  | "input_too_large"
  | "file_too_large"
  | "secret_key"
  | "invalid_json"
  | "invalid_snapshot"
  | "invalid_network"
  | "invalid_hop_limit"
  | "invalid_source"
  | "invalid_destination"
  | "invalid_venue"
  | "request_failed";

export interface ValidationDetail {
  field: string;
  row?: number;
  collection?: "orderBooks" | "pools";
}

export interface ConversionGraphForm {
  snapshot: string;
  hopLimit: string;
  source: string;
  destination: string;
}

export interface AssetIdentity {
  kind: "native" | "credit";
  code: string;
  issuer: string | null;
  key: string;
}

export interface Provenance {
  snapshotId: string | null;
  capturedAt: string | null;
  ledger: string | null;
  network: string | null;
}

export type VenueKind = "order_book" | "pool";

export interface VenueEdge {
  id: string;
  from: AssetIdentity;
  to: AssetIdentity;
  venueKind: VenueKind;
  venueId: string;
  provenance: Provenance;
}

export interface Exclusion {
  row: string;
  field: string;
  reason: "self_conversion" | "empty_book" | "missing_id";
}

export interface RouteHop {
  edgeId: string;
  fromKey: string;
  toKey: string;
  venueId: string;
  venueKind: VenueKind;
  snapshotId: string | null;
}

export interface CandidateRoute {
  id: string;
  hops: RouteHop[];
  hopCount: number;
}

export interface GraphComponent {
  id: string;
  assetKeys: string[];
}

export type EmptyReason =
  | "none"
  | "no_path"
  | "hop_limit"
  | "disconnected"
  | "no_edges";

export interface ParsedSnapshot {
  network: string | null;
  snapshotId: string | null;
  capturedAt: string | null;
  ledger: string | null;
  orderBooks: unknown[];
  pools: unknown[];
}

export interface ConversionGraphInput {
  snapshot: ParsedSnapshot;
  hopLimit: number;
  source: AssetIdentity;
  destination: AssetIdentity;
  rootProvenance: Provenance;
}

export interface ConversionGraphResult {
  network: string | null;
  snapshotId: string | null;
  source: AssetIdentity;
  destination: AssetIdentity;
  hopLimit: number;
  assets: AssetIdentity[];
  edges: VenueEdge[];
  exclusions: Exclusion[];
  routes: CandidateRoute[];
  truncated: boolean;
  components: GraphComponent[];
  disconnected: boolean;
  incompleteEvidence: string[];
  emptyReason: EmptyReason;
  connectivityOnly: true;
}
