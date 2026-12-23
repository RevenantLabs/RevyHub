import { copy } from "@/features/payout-duplicates/copy";
import { displayAmount } from "@/features/payout-duplicates/lib/stroops";
import type {
  MemoType,
  NetworkName,
  OverlapKind,
  PayoutFingerprint,
  SourceRef
} from "@/features/payout-duplicates/types";

export function formatAmount(amount: string, stroops: bigint): string {
  return `${displayAmount(stroops)} (${amount} stroops-normalized)`;
}

export function formatNetwork(network: NetworkName | null): string {
  if (!network) return copy.networkAbsent;
  return copy.networkNames[network];
}

export function formatMemoType(memoType: MemoType): string {
  return copy.memoTypeNames[memoType];
}

export function formatIssuer(issuer: string | null): string {
  return issuer ?? copy.nativeIssuer;
}

export function formatSource(source: SourceRef): string {
  return `${source.batchId} · row ${source.rowRef} · ${source.path}`;
}

export function formatFingerprintKey(fingerprint: PayoutFingerprint): string {
  return fingerprint.key;
}

export function formatOverlapStatus(status: OverlapKind): string {
  return copy.overlapNames[status];
}

export function formatChangedFields(fields: string[]): string {
  return fields.length ? fields.join(", ") : copy.noChangedFields;
}
