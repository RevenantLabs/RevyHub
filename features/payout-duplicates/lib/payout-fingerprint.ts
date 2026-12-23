import { err, ok, type Result } from "@/core/result/result";
import { normalizeAsset } from "@/features/payout-duplicates/lib/asset-identity";
import { normalizeDestination } from "@/features/payout-duplicates/lib/destination";
import { normalizeMemoType } from "@/features/payout-duplicates/lib/memo-type";
import { normalizeNetwork } from "@/features/payout-duplicates/lib/network";
import { fieldStartsWithSecret } from "@/features/payout-duplicates/lib/secret-guard";
import { formatStroops, parseStroops } from "@/features/payout-duplicates/lib/stroops";
import type {
  FingerprintExclusion,
  PayoutDuplicatesErrorCode,
  PayoutFingerprint,
  RawPayoutDocument,
  RawPayoutRow,
  ReviewFailure,
  ValidationIssue
} from "@/features/payout-duplicates/types";

const MAX_REFERENCE_LENGTH = 64;

function failure(
  code: PayoutDuplicatesErrorCode,
  issues: ValidationIssue[]
): Result<PayoutFingerprint[], PayoutDuplicatesErrorCode, ReviewFailure> {
  return err(code, { code, issues });
}

function exclusion(path: string, field: string, reason: string): FingerprintExclusion {
  return { path, field, reason };
}

function normalizeReference(raw: string | null, path: string, issues: ValidationIssue[]): string | null {
  if (raw === null) return null;
  const value = raw.trim();
  if (!value) return null;
  if (value.length > MAX_REFERENCE_LENGTH) {
    issues.push({ path: `${path}.reference`, code: "invalid_reference" });
    return null;
  }
  if (fieldStartsWithSecret(value)) {
    issues.push({ path: `${path}.reference`, code: "secret_key_rejected" });
    return null;
  }
  return value;
}

/**
 * Normalize destination, network, memo type, issuer and amount while keeping
 * the original batch and row references on every fingerprint.
 */
export function fingerprintPayouts(
  document: RawPayoutDocument
): Result<PayoutFingerprint[], PayoutDuplicatesErrorCode, ReviewFailure> {
  const issues: ValidationIssue[] = [];
  const fingerprints: PayoutFingerprint[] = [];
  const documentNetwork = document.network;

  for (const batch of [document.earlier, document.next]) {
    for (const row of batch.rows) {
      const fingerprint = fingerprintRow(row, batch.role, batch.id, documentNetwork, issues);
      if (fingerprint) fingerprints.push(fingerprint);
    }
  }

  if (issues.some((issue) => issue.code === "secret_key_rejected")) {
    return failure("secret_key_rejected", issues.filter((issue) => issue.code === "secret_key_rejected"));
  }

  if (issues.length > 0) {
    return failure(issues[0].code, issues);
  }

  return ok(fingerprints);
}

function fingerprintRow(
  row: RawPayoutRow,
  batchRole: "earlier" | "next",
  batchId: string,
  documentNetwork: string | null,
  issues: ValidationIssue[]
): PayoutFingerprint | null {
  const exclusions: FingerprintExclusion[] = [];
  const path = row.path;

  const destination = normalizeDestination(row.destination);
  if (!destination.ok) {
    issues.push({ path: `${path}.destination`, code: destination.code });
  } else if (destination.value.destination !== row.destination) {
    exclusions.push(exclusion(path, "destination", "trimmed or uppercased"));
  }

  const networkSource = row.network ?? documentNetwork;
  const network = normalizeNetwork(networkSource);
  if (!network) {
    issues.push({ path: row.network ? `${path}.network` : "network", code: "invalid_network" });
  } else if (networkSource && network !== networkSource.trim().toLowerCase()) {
    exclusions.push(exclusion(path, "network", "alias or passphrase collapsed"));
  } else if (!row.network && documentNetwork) {
    exclusions.push(exclusion(path, "network", "inherited from document"));
  }

  const memoType = normalizeMemoType(row.memoType);
  if (!memoType) {
    issues.push({ path: `${path}.memoType`, code: "invalid_memo_type" });
  } else if (row.memoType.trim() && memoType !== row.memoType.trim().toLowerCase()) {
    exclusions.push(exclusion(path, "memoType", "alias collapsed"));
  } else if (!row.memoType.trim()) {
    exclusions.push(exclusion(path, "memoType", "defaulted to none"));
  }

  const asset = normalizeAsset(row.assetCode, row.issuer);
  if (!asset.ok) {
    issues.push({ path: `${path}.${asset.field}`, code: asset.code });
  } else if (asset.value.issuer === null && (row.issuer ?? "").trim()) {
    exclusions.push(exclusion(path, "issuer", "native payouts carry no issuer"));
  } else if (asset.value.issuer && asset.value.issuer !== row.issuer) {
    exclusions.push(exclusion(path, "issuer", "uppercased"));
  }

  const stroops = parseStroops(row.amount);
  if (stroops === null) {
    issues.push({ path: `${path}.amount`, code: "invalid_amount" });
  }

  const reference = normalizeReference(row.reference, path, issues);

  if (
    !destination.ok ||
    !network ||
    !memoType ||
    !asset.ok ||
    stroops === null
  ) {
    return null;
  }

  const amount = formatStroops(stroops);
  if (amount !== row.amount.trim()) {
    exclusions.push(exclusion(path, "amount", "padded to seven decimals"));
  }

  const key = [
    network,
    destination.value.destination,
    memoType,
    asset.value.assetKey,
    amount
  ].join("|");

  return {
    key,
    source: {
      batchRole,
      batchId,
      rowRef: row.rowRef,
      path,
      index: row.index
    },
    reference,
    original: {
      destination: row.destination,
      network: row.network ?? documentNetwork,
      memoType: row.memoType,
      issuer: row.issuer,
      amount: row.amount,
      assetCode: row.assetCode,
      reference: row.reference
    },
    normalized: {
      destination: destination.value.destination,
      network,
      memoType,
      issuer: asset.value.issuer,
      assetCode: asset.value.assetCode,
      assetKey: asset.value.assetKey,
      amount,
      stroops,
      muxedId: destination.value.muxedId,
      baseDestination: destination.value.baseDestination
    },
    exclusions
  };
}
