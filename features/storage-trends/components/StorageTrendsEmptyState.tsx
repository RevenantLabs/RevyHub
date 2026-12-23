import { HardDrive } from "lucide-react";
import { EmptyState } from "@/core/ui/EmptyState";
import { copy } from "@/features/storage-trends/copy";
import { sampleExpected } from "@/features/storage-trends/fixtures/storageTrends.fixture";
import { formatByteSize } from "@/features/storage-trends/lib/format";

export function StorageTrendsEmptyState() {
  return (
    <div className="space-y-4" style={{ maxWidth: "100%", minWidth: 0 }}>
      <EmptyState icon={HardDrive} title={copy.emptyTitle} description={copy.emptyDescription} />
      <section
        aria-labelledby="storage-trends-sample-title"
        className="rounded-lg border border-dashed border-[#c7d6e8] bg-white/50 p-4 sm:p-5"
        style={{ maxWidth: "100%", overflowX: "auto" }}
      >
        <h2 id="storage-trends-sample-title" className="text-base font-bold text-[#172033]">
          {copy.sampleTitle}
        </h2>
        <p className="mt-2 text-sm leading-6 text-[#4e5c73]">{copy.sampleDescription}</p>
        <h3 className="mt-4 text-sm font-bold text-[#172033]">{copy.sampleExpectedTitle}</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#172033]">
          <li>Ledger 1000: {formatByteSize(sampleExpected.firstObservedBytes)} observed</li>
          <li>Ledger 1100: {formatByteSize(sampleExpected.secondObservedBytes)} observed</li>
          <li>
            counter resized by {formatByteSize(sampleExpected.counterDelta)}; hits is newly observed
          </li>
        </ul>
        <p className="mt-3 text-sm leading-6 text-[#4e5c73]">{copy.sampleLoadHint}</p>
      </section>
    </div>
  );
}
