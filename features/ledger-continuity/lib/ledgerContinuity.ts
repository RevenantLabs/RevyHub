import { indexHeaders } from "@/features/ledger-continuity/lib/header-index";
import { continuityRanges } from "@/features/ledger-continuity/lib/continuity-ranges";
import type { ContinuityReport, Header, NetworkReport } from "@/features/ledger-continuity/types";

export function buildContinuityReport(headers: Header[]): ContinuityReport {
  const networks: NetworkReport[] = [...indexHeaders(headers)].map(([network, groups]) => ({ network, groups, ...continuityRanges(network, groups) }));
  const duplicateCount = networks.reduce((sum, item) => sum + item.groups.reduce((n, group) => n + group.duplicateRows.length, 0), 0);
  const conflictCount = networks.reduce((sum, item) => sum + item.groups.filter((group) => group.conflict).length, 0);
  const incomplete = networks.some((item) => item.gaps.length || item.links.length || item.groups.some((group) => group.conflict) || item.groups.length < 2);
  return { headers, networks, inputRows: headers.length, duplicateCount, conflictCount, evidence: !headers.length ? "empty" : incomplete ? "incomplete" : "linked" };
}
