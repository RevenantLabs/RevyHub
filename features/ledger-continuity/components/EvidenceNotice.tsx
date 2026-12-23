import { copy } from "@/features/ledger-continuity/copy";
import type { ContinuityReport } from "@/features/ledger-continuity/types";
export function EvidenceNotice({ evidence }: { evidence: ContinuityReport["evidence"] }) { return <p className="mt-4 rounded border border-slate-300 bg-slate-50 p-3 text-sm" role="status">{copy[evidence]}</p>; }
