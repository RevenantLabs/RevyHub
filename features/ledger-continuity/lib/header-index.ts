import type { Header, HeaderGroup } from "@/features/ledger-continuity/types";

export function indexHeaders(headers: Header[]): Map<string, HeaderGroup[]> {
  const networks = new Map<string, Map<string, HeaderGroup>>();
  for (const header of headers) {
    let sequences = networks.get(header.network);
    if (!sequences) { sequences = new Map(); networks.set(header.network, sequences); }
    const key = BigInt(header.sequence).toString();
    let group = sequences.get(key);
    if (!group) {
      group = { network: header.network, sequence: key, variants: [], duplicateRows: [], conflict: false };
      sequences.set(key, group);
    }
    if (group.variants.some((variant) => variant.hash === header.hash && variant.prevHash === header.prevHash)) group.duplicateRows.push(header.row);
    else group.variants.push(header);
    group.conflict = group.variants.length > 1;
  }
  return new Map([...networks].sort(([a], [b]) => a.localeCompare(b)).map(([network, sequences]) => [network, [...sequences.values()].sort((a, b) => BigInt(a.sequence) < BigInt(b.sequence) ? -1 : BigInt(a.sequence) > BigInt(b.sequence) ? 1 : 0)]));
}
