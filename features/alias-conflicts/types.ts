import type { StellarNetwork } from "@/core/network/types";

export type AliasErrorCode = "empty_input" | "too_large" | "invalid_json" | "invalid_shape" | "invalid_network" | "invalid_alias" | "invalid_address" | "invalid_muxed_id" | "secret_key";
export interface AliasErrorDetail { source: 1 | 2; field: string }
export interface ContactIdentity {
  source: 1 | 2;
  row: number;
  network: StellarNetwork;
  alias: string;
  normalizedAlias: string;
  address: string;
  baseAddress: string;
  muxedId: string | null;
  assetIssuer: string | null;
  destination: string;
}
export interface ParsedExport { network: StellarNetwork; contacts: ContactIdentity[] }
export interface AliasInput { first: ParsedExport; second: ParsedExport }
export interface Finding { label: string; contacts: ContactIdentity[] }
export interface AliasResult {
  contacts: ContactIdentity[];
  aliasConflicts: Finding[];
  destinationLabels: Finding[];
  excluded: ContactIdentity[];
  incomplete: boolean;
}
