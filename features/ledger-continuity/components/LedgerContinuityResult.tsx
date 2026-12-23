import { Card } from "@/core/ui/Card";
import { copy } from "@/features/ledger-continuity/copy";
import { ReportSummary } from "@/features/ledger-continuity/components/ReportSummary";
import { EvidenceNotice } from "@/features/ledger-continuity/components/EvidenceNotice";
import { HeaderIndexView } from "@/features/ledger-continuity/components/HeaderIndexView";
import { ContinuityRangesView } from "@/features/ledger-continuity/components/ContinuityRangesView";
import type { ContinuityReport } from "@/features/ledger-continuity/types";
export function LedgerContinuityResult({ result }: { result: ContinuityReport }) { return <div className="space-y-5"><Card><ReportSummary result={result} /><EvidenceNotice evidence={result.evidence} /></Card>{result.evidence !== "empty" && <><Card><h2 className="mb-3 text-lg font-bold">{copy.indexTitle}</h2><HeaderIndexView networks={result.networks} /></Card><Card><h2 className="mb-3 text-lg font-bold">{copy.rangesTitle}</h2><ContinuityRangesView networks={result.networks} /></Card></>}</div>; }
