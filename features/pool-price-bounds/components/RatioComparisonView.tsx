import { DataList } from "@/core/ui/DataList";
import { copy } from "@/features/pool-price-bounds/copy";
import {
  formatRational,
  formatRelation,
  formatSignedRational,
  formatWithinRange
} from "@/features/pool-price-bounds/lib/format";
import type { RatioComparison, ReviewResult } from "@/features/pool-price-bounds/types";

function SourceLink({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      className="font-semibold text-[#146783] underline decoration-[#82cbe3] underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7]"
    >
      {copy.sourceLink}: {children}
    </a>
  );
}

function ComparisonBody({ comparison }: { comparison: RatioComparison }) {
  return (
    <DataList
      items={[
        {
          label: copy.ratioLabel,
          value: (
            <span>
              {formatRational(comparison.observed)}{" "}
              <SourceLink href="#source-pool-reserves-0">{copy.assetALabel}</SourceLink>
              {", "}
              <SourceLink href="#source-pool-reserves-1">{copy.assetBLabel}</SourceLink>
            </span>
          )
        },
        {
          label: copy.rangeLabel,
          value: (
            <span>
              <SourceLink href="#source-deposit-minPrice">{copy.minPriceLabel}</SourceLink>
              {" – "}
              <SourceLink href="#source-deposit-maxPrice">{copy.maxPriceLabel}</SourceLink>
            </span>
          )
        },
        { label: copy.withinLabel, value: formatWithinRange(comparison.withinRange) },
        {
          label: copy.distanceMinLabel,
          value: `${formatSignedRational(comparison.distanceToMin.signed)} (${formatRelation(comparison.distanceToMin.relation)}; |d| ${formatRational(comparison.distanceToMin.absolute)})`
        },
        {
          label: copy.distanceMaxLabel,
          value: `${formatSignedRational(comparison.distanceToMax.signed)} (${formatRelation(comparison.distanceToMax.relation)}; |d| ${formatRational(comparison.distanceToMax.absolute)})`
        }
      ]}
    />
  );
}

export function RatioComparisonView({ result }: { result: ReviewResult }) {
  return (
    <section aria-labelledby="ratio-comparison-title" className="space-y-3">
      <h3 id="ratio-comparison-title" className="text-base font-bold text-[#172033]">
        {copy.comparisonTitle}
      </h3>
      {result.comparison ? (
        <ComparisonBody comparison={result.comparison} />
      ) : (
        <p className="text-sm leading-6 text-[#4e5c73]">{copy.emptyPoolDescription}</p>
      )}
    </section>
  );
}
