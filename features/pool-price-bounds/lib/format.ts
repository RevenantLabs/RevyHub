import { copy } from "@/features/pool-price-bounds/copy";
import { formatStroops } from "@/features/pool-price-bounds/lib/stroops";
import type {
  BoundRelation,
  IdentityCheck,
  NetworkName,
  RationalPrice
} from "@/features/pool-price-bounds/types";

export function formatRational(value: RationalPrice): string {
  return `${value.n.toString()}/${value.d.toString()}`;
}

export function formatSignedRational(value: RationalPrice): string {
  const rendered = formatRational({ n: value.n < 0n ? -value.n : value.n, d: value.d });
  if (value.n < 0n) return `-${rendered}`;
  if (value.n > 0n) return `+${rendered}`;
  return rendered;
}

export function formatRelation(relation: BoundRelation): string {
  return copy.relationNames[relation];
}

export function formatIdentityCheck(check: IdentityCheck): string {
  return copy.identityNames[check];
}

export function formatNetwork(network: NetworkName | null): string {
  if (!network) return copy.networkAbsent;
  return copy.networkNames[network];
}

export function formatReserveAmount(amount: string, stroops: bigint): string {
  return `${amount} (${formatStroops(stroops)} stroops)`;
}

export function formatWithinRange(withinRange: boolean): string {
  return withinRange ? copy.withinRange : copy.outsideRange;
}
