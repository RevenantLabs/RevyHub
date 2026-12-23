"use client";

import { Button } from "@/core/ui/Button";
import { copy } from "@/features/conversion-graph/copy";

export function SampleControls({
  onLoadSample,
  onReset,
  pending
}: {
  onLoadSample: () => void;
  onReset: () => void;
  pending: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-3">
      <Button type="button" variant="secondary" onClick={onLoadSample} disabled={pending}>
        {copy.loadSample}
      </Button>
      <Button type="button" variant="ghost" onClick={onReset} disabled={pending}>
        {copy.reset}
      </Button>
    </div>
  );
}
