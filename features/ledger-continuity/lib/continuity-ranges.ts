import type { ContinuityRange, Gap, HeaderGroup, LinkIssue } from "@/features/ledger-continuity/types";

const sourceRows = (group: HeaderGroup) => [...group.variants.map((header) => header.row), ...group.duplicateRows].sort((a, b) => a - b);

/** A range extends only across adjacent, unambiguous, locally matching references. */
export function continuityRanges(network: string, groups: HeaderGroup[]): { ranges: ContinuityRange[]; gaps: Gap[]; links: LinkIssue[] } {
  const ranges: ContinuityRange[] = [];
  const gaps: Gap[] = [];
  const links: LinkIssue[] = [];
  if (!groups.length) return { ranges, gaps, links };
  let range: ContinuityRange = { network, from: groups[0].sequence, to: groups[0].sequence, rows: sourceRows(groups[0]) };
  for (let i = 1; i < groups.length; i++) {
    const previous = groups[i - 1];
    const current = groups[i];
    const difference = BigInt(current.sequence) - BigInt(previous.sequence);
    const rows = [...sourceRows(previous), ...sourceRows(current)];
    if (difference > 1n) gaps.push({ network, after: previous.sequence, before: current.sequence, missingFrom: (BigInt(previous.sequence) + 1n).toString(), missingTo: (BigInt(current.sequence) - 1n).toString(), count: (difference - 1n).toString(), rows });
    const linkable = !previous.conflict && !current.conflict && difference === 1n;
    const matches = linkable && current.variants[0].prevHash === previous.variants[0].hash;
    if (linkable && !matches) links.push({ network, from: previous.sequence, to: current.sequence, expected: previous.variants[0].hash, actual: current.variants[0].prevHash, rows });
    if (matches) { range.to = current.sequence; range.rows.push(...sourceRows(current)); }
    else { ranges.push(range); range = { network, from: current.sequence, to: current.sequence, rows: sourceRows(current) }; }
  }
  ranges.push(range);
  return { ranges, gaps, links };
}
