"use client";

import { Button } from "@/core/ui/Button";
import { copy } from "@/features/payout-duplicates/copy";
import { sampleAnnotation } from "@/features/payout-duplicates/fixtures/annotated-sample.fixture";

export function SampleControls({
  sampleLoaded,
  onLoadSample,
  onReset
}: {
  sampleLoaded: boolean;
  onLoadSample: () => void;
  onReset: () => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button type="button" variant="secondary" onClick={onLoadSample}>
          {copy.loadSample}
        </Button>
        <Button type="button" variant="ghost" onClick={onReset}>
          {copy.reset}
        </Button>
      </div>
      {sampleLoaded ? (
        <section
          aria-labelledby="sample-annotation-title"
          className="rounded-md border border-[#c7d6e8] bg-white/60 p-3"
        >
          <h2 id="sample-annotation-title" className="text-sm font-bold text-[#172033]">
            {copy.sampleTitle}
          </h2>
          <p className="mt-1 text-xs leading-5 text-[#4e5c73]">{copy.sampleNotes}</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-5 text-[#4e5c73]">
            {sampleAnnotation.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-[#68758a]">{copy.replaceHint}</p>
        </section>
      ) : null}
    </div>
  );
}
