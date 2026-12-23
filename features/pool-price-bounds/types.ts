export type PoolPriceBoundsErrorCode =
  | "empty_input"
  | "input_too_large"
  | "secret_key_rejected"
  | "malformed_json"
  | "invalid_document"
  | "missing_deposit"
  | "missing_pool"
  | "invalid_pool_id"
  | "pool_identity_mismatch"
  | "invalid_reserve_count"
  | "invalid_asset"
  | "identical_assets"
  | "reserve_order_invalid"
  | "invalid_amount"
  | "invalid_price"
  | "reversed_bounds"
  | "invalid_network"
  | "invalid_fee"
  | "inconsistent_pool_state"
  | "empty_result"
  | "incomplete_evidence"
  | "unexpected_failure";

export type NetworkName = "testnet" | "mainnet" | "public" | "unknown";

export interface ValidationIssue {
  path: string;
  code: PoolPriceBoundsErrorCode;
}

export interface RationalPrice {
  n: bigint;
  d: bigint;
}

export interface ParsedAsset {
  kind: "native" | "credit";
  code: string;
  issuer: string | null;
  canonical: string;
}

export interface ParsedReserve {
  index: 0 | 1;
  asset: ParsedAsset;
  amount: string;
  stroops: bigint;
  path: string;
}

export interface ParsedDeposit {
  liquidityPoolId: string;
  maxAmountA: string;
  maxAmountB: string;
  maxAmountAStroops: bigint;
  maxAmountBStroops: bigint;
  minPrice: RationalPrice;
  maxPrice: RationalPrice;
}

export interface ParsedPool {
  id: string;
  feeBp: number | null;
  totalShares: string | null;
  totalSharesStroops: bigint | null;
  reserves: [ParsedReserve, ParsedReserve];
}

export interface ReviewInput {
  network: NetworkName | null;
  deposit: ParsedDeposit;
  pool: ParsedPool;
}

export type BoundRelation = "below" | "equal" | "above";

export interface BoundaryDistance {
  /** Signed reserveA/reserveB minus the named bound, reduced. */
  signed: RationalPrice;
  /** Absolute distance as a reduced rational. */
  absolute: RationalPrice;
  relation: BoundRelation;
  /** Cross-product remainder used for the exact comparison. */
  crossProduct: bigint;
}

export interface RatioComparison {
  observed: RationalPrice;
  reserveAStroops: bigint;
  reserveBStroops: bigint;
  withinRange: boolean;
  distanceToMin: BoundaryDistance;
  distanceToMax: BoundaryDistance;
}

export type IdentityCheck = "id_match" | "id_and_hash_match";

export interface NormalizedBounds {
  network: NetworkName | null;
  depositPoolId: string;
  snapshotPoolId: string;
  computedPoolId: string | null;
  identityCheck: IdentityCheck;
  feeBp: number | null;
  assetA: ParsedAsset;
  assetB: ParsedAsset;
  reserves: [ParsedReserve, ParsedReserve];
  maxAmountA: string;
  maxAmountB: string;
  minPrice: RationalPrice;
  maxPrice: RationalPrice;
  emptyPool: boolean;
  sourcePaths: {
    deposit: string;
    pool: string;
    reserveA: string;
    reserveB: string;
    minPrice: string;
    maxPrice: string;
  };
}

export type ReviewOutcome = "compared" | "empty" | "incomplete";

export interface ReviewResult {
  outcome: ReviewOutcome;
  bounds: NormalizedBounds;
  comparison: RatioComparison | null;
  limitation: "empty_reserves" | "empty_pool" | null;
}

export interface ReviewFailure {
  code: PoolPriceBoundsErrorCode;
  issues: ValidationIssue[];
}
