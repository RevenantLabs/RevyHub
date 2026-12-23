import type { NetworkName } from "@/features/payout-duplicates/types";

const TESTNET_PASSPHRASE = "test sdf network ; september 2015";
const PUBLIC_PASSPHRASE = "public global stellar network ; september 2015";
const FUTURENET_PASSPHRASE = "test sdf future network ; october 2022";

/** Collapse network aliases and passphrases onto a stable identity. */
export function normalizeNetwork(raw: string | null | undefined): NetworkName | null {
  if (raw === null || raw === undefined) return null;
  const value = raw.trim().toLowerCase();
  if (!value) return null;
  if (value === "testnet" || value === TESTNET_PASSPHRASE) return "testnet";
  if (value === "public" || value === "mainnet" || value === PUBLIC_PASSPHRASE) return "public";
  if (value === "futurenet" || value === FUTURENET_PASSPHRASE) return "futurenet";
  return null;
}
