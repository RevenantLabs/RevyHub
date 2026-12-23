import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { DepositBoundsView } from "@/features/pool-price-bounds/components/DepositBoundsView";
import { RatioComparisonView } from "@/features/pool-price-bounds/components/RatioComparisonView";
import { SummaryDetailTabs } from "@/features/pool-price-bounds/components/SummaryDetailTabs";
import { copy } from "@/features/pool-price-bounds/copy";
import {
  formatRational,
  formatWithinRange
} from "@/features/pool-price-bounds/lib/format";
import type { ReviewResult } from "@/features/pool-price-bounds/types";

export function PoolPriceBoundsResult({ result }: { result: ReviewResult }) {
  const summary = (
    <div className="space-y-4">
      {result.outcome === "incomplete" ? (
        <StatusMessage
          type="warning"
          title={copy.emptyPoolTitle}
          description={copy.emptyPoolDescription}
        />
      ) : (
        <StatusMessage
          type={result.comparison?.withinRange ? "success" : "warning"}
          title={copy.resultTitle}
          description={
            result.comparison
              ? `${formatWithinRange(result.comparison.withinRange)}. Observed ratio ${formatRational(result.comparison.observed)}.`
              : copy.incompleteTitle
          }
        />
      )}
      <RatioComparisonView result={result} />
    </div>
  );

  const detail = (
    <div className="space-y-5">
      <DepositBoundsView bounds={result.bounds} />
      <section aria-labelledby="exclusions-title">
        <h3 id="exclusions-title" className="text-base font-bold text-[#172033]">
          {copy.exclusionTitle}
        </h3>
        <p className="mt-2 text-sm leading-6 text-[#4e5c73]">{copy.noShares}</p>
      </section>
    </div>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.resultTitle}</CardTitle>
      </CardHeader>
      <SummaryDetailTabs summary={summary} detail={detail} />
    </Card>
  );
}
