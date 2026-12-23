/**
 * Networks whose identity is preserved exactly as written.
 *
 * `public` and `mainnet` are both accepted and are not treated as aliases:
 * joining them would hide a mismatch in the source logs.
 */
export const SUPPORTED_NETWORKS = ["testnet", "mainnet", "public", "futurenet"] as const;

export type SupportedNetwork = (typeof SUPPORTED_NETWORKS)[number];

const HASH_PATTERN = /^[0-9a-fA-F]{64}$/;

export function isSupportedNetwork(value: string): value is SupportedNetwork {
  return (SUPPORTED_NETWORKS as readonly string[]).includes(value);
}

/** True when `value` is a 64-character hexadecimal transaction hash. */
export function isTransactionHash(value: string): boolean {
  return HASH_PATTERN.test(value);
}

/**
 * Canonical hash used only for joining.
 *
 * Hex hashes are case-insensitive on the network; the original spelling is
 * kept on the record for display.
 */
export function canonicalHash(hash: string): string {
  return hash.toLowerCase();
}

/**
 * Join key: exact network identity plus the canonical hash.
 *
 * A separator that cannot appear in either part keeps `testnet` + `ab…` from
 * colliding with a differently split pair.
 */
export function joinKey(network: string, hash: string): string {
  return `${network}\u0000${canonicalHash(hash)}`;
}

/** DOM id for a joined payment, safe to use as a fragment target. */
export function paymentDomId(network: string, hash: string): string {
  return `join-${network}-${canonicalHash(hash)}`;
}
