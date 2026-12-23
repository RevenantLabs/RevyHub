import { BookUser } from "lucide-react";
import { EmptyState } from "@/core/ui/EmptyState";
import { copy } from "@/features/alias-conflicts/copy";
export function AliasConflictsEmptyState() { return <EmptyState icon={BookUser} title={copy.emptyTitle} description={copy.emptyDescription} />; }
