"use client";

import { KeyRound } from "lucide-react";
import { EmptyState } from "@/core/ui/EmptyState";
import { copy } from "@/features/soroban-storage-key-collision-auditor/copy";

export function SorobanStorageKeyCollisionAuditorEmptyState() {
  return (
    <EmptyState
      icon={KeyRound}
      title={copy.emptyTitle}
      description={copy.emptyDescription}
    />
  );
}
