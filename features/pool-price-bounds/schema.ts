import { err, ok, type Result } from "@/core/result/result";
import { parseAssetLabel } from "@/features/pool-price-bounds/lib/asset-order";
import { normalizePoolId, parseFeeBp } from "@/features/pool-price-bounds/lib/pool-identity";
import { parseRationalPrice } from "@/features/pool-price-bounds/lib/rational";
import { containsSecretMaterial, valueStartsWithSecret } from "@/features/pool-price-bounds/lib/secret-guard";
import { isPositiveAmount, parseStroops } from "@/features/pool-price-bounds/lib/stroops";
import type {
  NetworkName,
  ParsedDeposit,
  ParsedPool,
  ParsedReserve,
  PoolPriceBoundsErrorCode,
  ReviewFailure,
  ReviewInput,
  ValidationIssue
} from "@/features/pool-price-bounds/types";

export const MAX_DOCUMENT_LENGTH = 40_000;

const NETWORKS = new Set<NetworkName>(["testnet", "mainnet", "public", "unknown"]);

function failure(
  code: PoolPriceBoundsErrorCode,
  issues: ValidationIssue[]
): Result<ReviewInput, PoolPriceBoundsErrorCode, ReviewFailure> {
  return err(code, { code, issues });
}

function readField(record: Record<string, unknown>, ...keys: string[]): unknown {
  for (const key of keys) {
    if (key in record) return record[key];
  }
  return undefined;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function scanSecrets(value: unknown): boolean {
  if (valueStartsWithSecret(value)) return true;
  if (Array.isArray(value)) return value.some(scanSecrets);
  if (value && typeof value === "object") {
    return Object.values(value as Record<string, unknown>).some(scanSecrets);
  }
  return false;
}

function parseNetwork(raw: unknown, issues: ValidationIssue[]): NetworkName | null {
  if (raw === undefined || raw === null || raw === "") return null;
  if (typeof raw !== "string" || !NETWORKS.has(raw.trim() as NetworkName)) {
    issues.push({ path: "network", code: "invalid_network" });
    return null;
  }
  return raw.trim() as NetworkName;
}

function parseDeposit(raw: unknown, issues: ValidationIssue[]): ParsedDeposit | null {
  const record = asRecord(raw);
  if (!record) {
    issues.push({ path: "deposit", code: "missing_deposit" });
    return null;
  }

  const liquidityPoolId = normalizePoolId(readField(record, "liquidityPoolId", "liquidity_pool_id"));
  if (!liquidityPoolId) {
    issues.push({ path: "deposit.liquidityPoolId", code: "invalid_pool_id" });
  }

  const maxAmountA = readField(record, "maxAmountA", "max_amount_a");
  const maxAmountB = readField(record, "maxAmountB", "max_amount_b");
  const maxAmountAStroops = typeof maxAmountA === "string" ? parseStroops(maxAmountA) : null;
  const maxAmountBStroops = typeof maxAmountB === "string" ? parseStroops(maxAmountB) : null;
  if (!isPositiveAmount(maxAmountA) || maxAmountAStroops === null) {
    issues.push({ path: "deposit.maxAmountA", code: "invalid_amount" });
  }
  if (!isPositiveAmount(maxAmountB) || maxAmountBStroops === null) {
    issues.push({ path: "deposit.maxAmountB", code: "invalid_amount" });
  }

  const minPrice = parseRationalPrice(readField(record, "minPrice", "min_price"));
  const maxPrice = parseRationalPrice(readField(record, "maxPrice", "max_price"));
  if (!minPrice) issues.push({ path: "deposit.minPrice", code: "invalid_price" });
  if (!maxPrice) issues.push({ path: "deposit.maxPrice", code: "invalid_price" });

  if (
    !liquidityPoolId ||
    typeof maxAmountA !== "string" ||
    typeof maxAmountB !== "string" ||
    maxAmountAStroops === null ||
    maxAmountBStroops === null ||
    !minPrice ||
    !maxPrice
  ) {
    return null;
  }

  return {
    liquidityPoolId,
    maxAmountA: maxAmountA.trim(),
    maxAmountB: maxAmountB.trim(),
    maxAmountAStroops,
    maxAmountBStroops,
    minPrice,
    maxPrice
  };
}

function parseReserve(
  raw: unknown,
  index: 0 | 1,
  issues: ValidationIssue[]
): ParsedReserve | null {
  const path = `pool.reserves[${index}]`;
  const record = asRecord(raw);
  if (!record) {
    issues.push({ path, code: "invalid_asset" });
    return null;
  }
  const asset = parseAssetLabel(
    record.asset ?? {
      asset_type: record.asset_type ?? record.assetType,
      asset_code: record.asset_code ?? record.assetCode,
      asset_issuer: record.asset_issuer ?? record.assetIssuer
    }
  );
  if (!asset) {
    issues.push({ path: `${path}.asset`, code: "invalid_asset" });
  }
  const amount = record.amount;
  const stroops = parseStroops(amount);
  if (stroops === null) {
    issues.push({ path: `${path}.amount`, code: "invalid_amount" });
  }
  if (!asset || typeof amount !== "string" || stroops === null) return null;
  return { index, asset, amount: amount.trim(), stroops, path };
}

function parsePool(
  raw: unknown,
  issues: ValidationIssue[]
): ParsedPool | "empty" | null {
  const record = asRecord(raw);
  if (!record) {
    issues.push({ path: "pool", code: "missing_pool" });
    return null;
  }

  const id = normalizePoolId(readField(record, "id", "poolId", "pool_id"));
  if (!id) issues.push({ path: "pool.id", code: "invalid_pool_id" });

  const feeRaw = readField(record, "feeBp", "fee_bp", "fee");
  let feeBp: number | null = null;
  if (feeRaw !== undefined && feeRaw !== null && feeRaw !== "") {
    feeBp = parseFeeBp(feeRaw);
    if (feeBp === null) issues.push({ path: "pool.feeBp", code: "invalid_fee" });
  }

  const sharesRaw = readField(record, "totalShares", "total_shares");
  let totalShares: string | null = null;
  let totalSharesStroops: bigint | null = null;
  if (sharesRaw !== undefined && sharesRaw !== null && sharesRaw !== "") {
    totalSharesStroops = parseStroops(sharesRaw);
    if (totalSharesStroops === null || typeof sharesRaw !== "string") {
      issues.push({ path: "pool.totalShares", code: "invalid_amount" });
    } else {
      totalShares = sharesRaw.trim();
    }
  }

  const reservesRaw = record.reserves;
  if (!Array.isArray(reservesRaw)) {
    issues.push({ path: "pool.reserves", code: "incomplete_evidence" });
    return null;
  }
  if (reservesRaw.length === 0) return "empty";
  if (reservesRaw.length !== 2) {
    issues.push({ path: "pool.reserves", code: "invalid_reserve_count" });
    return null;
  }

  const reserveA = parseReserve(reservesRaw[0], 0, issues);
  const reserveB = parseReserve(reservesRaw[1], 1, issues);
  if (!id || !reserveA || !reserveB) return null;

  return {
    id,
    feeBp,
    totalShares,
    totalSharesStroops,
    reserves: [reserveA, reserveB]
  };
}

/** Parse pasted JSON into a validated review request without throwing. */
export function parsePoolPriceBoundsInput(
  raw: string
): Result<ReviewInput, PoolPriceBoundsErrorCode, ReviewFailure> {
  if (raw.length > MAX_DOCUMENT_LENGTH) {
    return failure("input_too_large", [{ path: "document", code: "input_too_large" }]);
  }
  if (containsSecretMaterial(raw)) {
    return failure("secret_key_rejected", [{ path: "document", code: "secret_key_rejected" }]);
  }

  const text = raw.trim();
  if (!text) {
    return failure("empty_input", [{ path: "document", code: "empty_input" }]);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return failure("malformed_json", [{ path: "document", code: "malformed_json" }]);
  }

  if (scanSecrets(parsed)) {
    return failure("secret_key_rejected", [{ path: "document", code: "secret_key_rejected" }]);
  }

  const document = asRecord(parsed);
  if (!document) {
    return failure("invalid_document", [{ path: "document", code: "invalid_document" }]);
  }

  const issues: ValidationIssue[] = [];
  const network = parseNetwork(document.network, issues);
  if (!("deposit" in document)) issues.push({ path: "deposit", code: "missing_deposit" });
  if (!("pool" in document)) issues.push({ path: "pool", code: "missing_pool" });

  const deposit = "deposit" in document ? parseDeposit(document.deposit, issues) : null;
  const pool = "pool" in document ? parsePool(document.pool, issues) : null;

  if (pool === "empty") {
    return failure("empty_result", [{ path: "pool.reserves", code: "empty_result" }]);
  }

  if (issues.some((issue) => issue.code === "incomplete_evidence")) {
    return failure("incomplete_evidence", issues);
  }

  if (!deposit || !pool || issues.length > 0) {
    const code = issues[0]?.code ?? "invalid_document";
    return failure(code, issues.length ? issues : [{ path: "document", code }]);
  }

  return ok({ network, deposit, pool });
}
