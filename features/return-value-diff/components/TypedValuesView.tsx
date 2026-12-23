import { Badge } from "@/core/ui/Badge";
import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import {
  captureLabels,
  copy,
  exclusionLabels,
  sideLabels
} from "@/features/return-value-diff/copy";
import { captureTone, formatTypedLabel } from "@/features/return-value-diff/lib/format";
import { sortedEntries } from "@/features/return-value-diff/lib/typed-values";
import type { NormalizedCapture, TypedValue } from "@/features/return-value-diff/types";

function TypedNode({ value, path }: { value: TypedValue; path: string }) {
  if (value.kind === "vec") {
    return (
      <li className="space-y-1">
        <p className="break-all font-mono text-xs text-[#172033]">
          <span className="font-bold">{path}</span> · vec[{value.items.length}]
        </p>
        {value.items.length ? (
          <ol className="ml-3 list-decimal space-y-1 border-l border-[#e3ebf5] pl-3">
            {value.items.map((item, index) => (
              <TypedNode key={`${path}[${index}]`} value={item} path={`${path}[${index}]`} />
            ))}
          </ol>
        ) : null}
      </li>
    );
  }

  if (value.kind === "map") {
    return (
      <li className="space-y-1">
        <p className="break-all font-mono text-xs text-[#172033]">
          <span className="font-bold">{path}</span> · map{"{"}
          {value.entries.length}
          {"}"}
        </p>
        {value.entries.length ? (
          <ul className="ml-3 space-y-1 border-l border-[#e3ebf5] pl-3">
            {sortedEntries(value.entries).map((entry, index) => (
              <li key={`${path}{${index}}`} className="space-y-1">
                <p className="text-xs text-[#4e5c73]">
                  key {formatTypedLabel(entry.key)}
                </p>
                <TypedNode value={entry.value} path={`${path}{${formatTypedLabel(entry.key)}}`} />
              </li>
            ))}
          </ul>
        ) : null}
      </li>
    );
  }

  return (
    <li className="break-all font-mono text-xs text-[#172033]">
      <span className="font-bold">{path}</span> · {formatTypedLabel(value)}
    </li>
  );
}

function CaptureCard({ capture }: { capture: NormalizedCapture }) {
  return (
    <section
      aria-labelledby={`capture-${capture.side}`}
      className="min-w-0 space-y-3 rounded-md border border-[#e3ebf5] bg-white/60 p-3"
    >
      <div className="flex flex-wrap items-center gap-2">
        <h3 id={`capture-${capture.side}`} className="text-sm font-bold text-[#172033]">
          {sideLabels[capture.side]}
        </h3>
        <Badge tone={captureTone(capture.status)}>{captureLabels[capture.status]}</Badge>
      </div>
      {capture.error ? (
        <p className="break-words text-xs text-[#9f342d]">{capture.error}</p>
      ) : null}
      {capture.value ? (
        <ol className="space-y-1">
          <TypedNode value={capture.value} path="$" />
        </ol>
      ) : (
        <p className="text-xs text-[#4e5c73]">{captureLabels[capture.status]}</p>
      )}
      {capture.exclusions.length ? (
        <ul className="space-y-1">
          {capture.exclusions.map((exclusion) => (
            <li key={`${exclusion.path}-${exclusion.reason}`} className="text-xs text-[#9a513f]">
              {exclusionLabels[exclusion.reason]} at {exclusion.path}
              {exclusion.typeName ? ` (${exclusion.typeName})` : ""}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-[#68758a]">{copy.noExclusions}</p>
      )}
    </section>
  );
}

/** Inspect normalized inputs and any exclusions from the first decode step. */
export function TypedValuesView({
  before,
  after
}: {
  before: NormalizedCapture;
  after: NormalizedCapture;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.inputsTitle}</CardTitle>
      </CardHeader>
      <div className="grid gap-4 md:grid-cols-2">
        <CaptureCard capture={before} />
        <CaptureCard capture={after} />
      </div>
    </Card>
  );
}
