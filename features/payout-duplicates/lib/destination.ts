import { StrKey, decodeAddressToMuxedAccount, extractBaseAddress } from "@stellar/stellar-sdk";
import { fieldStartsWithSecret } from "@/features/payout-duplicates/lib/secret-guard";
import type { PayoutDuplicatesErrorCode } from "@/features/payout-duplicates/types";

export interface NormalizedDestination {
  destination: string;
  baseDestination: string;
  muxedId: string | null;
}

/**
 * Normalize a payout destination.
 *
 * `G…` and `M…` stay distinct: a muxed address identifies a different payee
 * than its base account, and two muxed IDs on the same account are two payees.
 */
export function normalizeDestination(
  raw: string
): { ok: true; value: NormalizedDestination } | { ok: false; code: PayoutDuplicatesErrorCode } {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, code: "invalid_destination" };
  if (fieldStartsWithSecret(trimmed)) return { ok: false, code: "secret_key_rejected" };

  const destination = trimmed.toUpperCase();

  if (destination.startsWith("M")) {
    if (!StrKey.isValidMed25519PublicKey(destination)) {
      return { ok: false, code: "invalid_destination" };
    }
    const muxed = decodeAddressToMuxedAccount(destination, true).med25519();
    return {
      ok: true,
      value: {
        destination,
        baseDestination: extractBaseAddress(destination),
        muxedId: muxed.id().toString()
      }
    };
  }

  if (!StrKey.isValidEd25519PublicKey(destination)) {
    return { ok: false, code: "invalid_destination" };
  }

  return {
    ok: true,
    value: { destination, baseDestination: destination, muxedId: null }
  };
}
