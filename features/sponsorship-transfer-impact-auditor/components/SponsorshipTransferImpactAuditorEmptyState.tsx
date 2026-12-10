"use client";

import { Scale } from "lucide-react";
import { EmptyState } from "@/core/ui/EmptyState";
import { copy } from "@/features/sponsorship-transfer-impact-auditor/copy";

export function SponsorshipTransferImpactAuditorEmptyState() {
  return (
    <EmptyState
      icon={Scale}
      title={copy.emptyTitle}
      description={copy.emptyDescription}
    />
  );
}
