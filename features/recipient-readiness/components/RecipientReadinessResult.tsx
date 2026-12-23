"use client";

import { useState } from "react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/core/ui/Card";
import { CapacityLedgerView } from "@/features/recipient-readiness/components/CapacityLedgerView";
import { ReadinessSummary } from "@/features/recipient-readiness/components/ReadinessSummary";
import {
  ReadinessViewTabs,
  type ReadinessView
} from "@/features/recipient-readiness/components/ReadinessViewTabs";
import { RecipientIndexView } from "@/features/recipient-readiness/components/RecipientIndexView";
import { copy } from "@/features/recipient-readiness/copy";
import type { ReadinessReport, ReadinessSource } from "@/features/recipient-readiness/types";

export function RecipientReadinessResult({
  report,
  source
}: {
  report: ReadinessReport;
  source: ReadinessSource;
}) {
  const [view, setView] = useState<ReadinessView>("summary");

  return (
    <div className="space-y-4">
      <ReadinessViewTabs
        view={view}
        onViewChange={setView}
        summary={
          <ReadinessSummary
            report={report}
            source={source}
            onOpenDetail={() => setView("detail")}
          />
        }
        detail={
          report.kind === "empty" ? (
            <ReadinessSummary report={report} source={source} />
          ) : (
            <div className="space-y-4">
              <h2 className="sr-only">{copy.detailTitle}</h2>
              <RecipientIndexView rows={report.index} />
              <CapacityLedgerView rows={report.ledger} />
            </div>
          )
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>{copy.limitsTitle}</CardTitle>
          <CardDescription>{copy.limitsDescription}</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
