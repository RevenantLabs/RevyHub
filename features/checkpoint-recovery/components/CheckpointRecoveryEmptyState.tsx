import { ListRestart } from "lucide-react";
import { EmptyState } from "@/core/ui";
import { copy } from "../copy";
export function CheckpointRecoveryEmptyState() { return <EmptyState icon={ListRestart} title={copy.emptyTitle} description={copy.emptyDescription} />; }
