"use client";

import { Card } from "@/core/ui/Card";
import { SkeletonRows } from "@/core/ui/Skeleton";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { SponsorshipTransferImpactAuditorEmptyState } from "@/features/sponsorship-transfer-impact-auditor/components/SponsorshipTransferImpactAuditorEmptyState";
import { SponsorshipTransferImpactAuditorForm } from "@/features/sponsorship-transfer-impact-auditor/components/SponsorshipTransferImpactAuditorForm";
import { SponsorshipTransferImpactAuditorResult } from "@/features/sponsorship-transfer-impact-auditor/components/SponsorshipTransferImpactAuditorResult";
import { errorCopy } from "@/features/sponsorship-transfer-impact-auditor/copy";
import { useSponsorshipTransferImpactAuditor } from "@/features/sponsorship-transfer-impact-auditor/hooks/useSponsorshipTransferImpactAuditor";

export function SponsorshipTransferImpactAuditorPanel() {
  const { state, filter, setFilter, visibleChanges, submit, redactions } =
    useSponsorshipTransferImpactAuditor();

  return (
    <div className="space-y-5">
      <Card>
        <SponsorshipTransferImpactAuditorForm
          key={redactions}
          onSubmit={submit}
          disabled={state.status === "loading"}
        />
      </Card>

      {state.status === "loading" ? (
        <Card>
          <SkeletonRows rows={4} />
        </Card>
      ) : null}

      {state.status === "error" ? (
        <StatusMessage
          type="error"
          title={errorCopy[state.code].title}
          description={errorCopy[state.code].description}
        />
      ) : null}

      {state.status === "success" ? (
        <SponsorshipTransferImpactAuditorResult
          result={state.result}
          filter={filter}
          onFilterChange={setFilter}
          visibleChanges={visibleChanges}
        />
      ) : null}

      {state.status === "idle" ? (
        <SponsorshipTransferImpactAuditorEmptyState />
      ) : null}
    </div>
  );
}
