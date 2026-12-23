import { DataList } from "@/core/ui/DataList";
import { copy } from "@/features/pool-price-bounds/copy";
import {
  formatIdentityCheck,
  formatNetwork,
  formatRational,
  formatReserveAmount
} from "@/features/pool-price-bounds/lib/format";
import type { NormalizedBounds } from "@/features/pool-price-bounds/types";

export function DepositBoundsView({ bounds }: { bounds: NormalizedBounds }) {
  return (
    <section aria-labelledby="deposit-bounds-title" className="space-y-4">
      <h3 id="deposit-bounds-title" className="text-base font-bold text-[#172033]">
        {copy.boundsTitle}
      </h3>
      <DataList
        items={[
          { label: copy.networkLabel, value: formatNetwork(bounds.network) },
          { label: copy.identityLabel, value: formatIdentityCheck(bounds.identityCheck) },
          { label: copy.depositSection, value: bounds.depositPoolId, mono: true },
          { label: copy.poolSection, value: bounds.snapshotPoolId, mono: true },
          {
            label: copy.computedIdLabel,
            value: bounds.computedPoolId ?? copy.feeAbsent,
            mono: Boolean(bounds.computedPoolId)
          },
          {
            label: copy.feeLabel,
            value: bounds.feeBp === null ? copy.feeAbsent : `${bounds.feeBp} bp`
          },
          {
            label: copy.minPriceLabel,
            value: (
              <span id="source-deposit-minPrice">{formatRational(bounds.minPrice)}</span>
            )
          },
          {
            label: copy.maxPriceLabel,
            value: (
              <span id="source-deposit-maxPrice">{formatRational(bounds.maxPrice)}</span>
            )
          },
          { label: copy.maxAmountALabel, value: bounds.maxAmountA, mono: true },
          { label: copy.maxAmountBLabel, value: bounds.maxAmountB, mono: true }
        ]}
      />
      <div className="grid gap-3 md:grid-cols-2">
        <article
          id="source-pool-reserves-0"
          className="rounded-md border border-[#c7d6e8] p-3"
        >
          <h4 className="text-sm font-bold text-[#172033]">{copy.assetALabel}</h4>
          <p className="mt-1 break-all font-mono text-xs">{bounds.assetA.canonical}</p>
          <p className="mt-2 text-sm">
            {formatReserveAmount(bounds.reserves[0].amount, bounds.reserves[0].stroops)}
          </p>
        </article>
        <article
          id="source-pool-reserves-1"
          className="rounded-md border border-[#c7d6e8] p-3"
        >
          <h4 className="text-sm font-bold text-[#172033]">{copy.assetBLabel}</h4>
          <p className="mt-1 break-all font-mono text-xs">{bounds.assetB.canonical}</p>
          <p className="mt-2 text-sm">
            {formatReserveAmount(bounds.reserves[1].amount, bounds.reserves[1].stroops)}
          </p>
        </article>
      </div>
      <p className="text-sm leading-6 text-[#4e5c73]">{copy.unusedAmounts}</p>
      <p className="text-sm leading-6 text-[#4e5c73]">{copy.noShares}</p>
    </section>
  );
}
