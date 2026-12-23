import { Link2 } from "lucide-react";
import { EmptyState } from "@/core/ui/EmptyState";
import { copy } from "@/features/ledger-continuity/copy";
export function LedgerContinuityEmptyState() { return <EmptyState icon={Link2} title={copy.emptyTitle} description={copy.emptyDescription} />; }
