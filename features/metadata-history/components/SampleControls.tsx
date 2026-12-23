"use client";

import { Button } from "@/core/ui/Button";
import { copy } from "@/features/metadata-history/copy";

export function SampleControls({
  onLoadSample,
  onReplace,
  onReset,
  pending
}: {
  onLoadSample: () => void;
  onReplace: () => void;
  onReset: () => void;
  pending: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button type="button" variant="secondary" onClick={onLoadSample} disabled={pending}>
        {copy.loadSample}
      </Button>
      <Button type="button" variant="ghost" onClick={onReplace} disabled={pending}>
        {copy.replaceInput}
      </Button>
      <Button type="button" variant="ghost" onClick={onReset} disabled={pending}>
        {copy.reset}
      </Button>
    </div>
  );
}
