import { Badge } from "@/core/ui/Badge";
import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { collapsedSummary, copy, deltaLabels } from "@/features/return-value-diff/copy";
import { fill, formatSide, statusTone } from "@/features/return-value-diff/lib/format";
import type { ValueDelta } from "@/features/return-value-diff/types";

function DeltaBody({ delta }: { delta: ValueDelta }) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={`#source-${encodeURIComponent(delta.path)}`}
          className="break-all font-mono text-xs font-semibold text-[#146783] underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7]"
        >
          {fill(copy.sourceLink, { path: delta.path })}
        </a>
        <Badge tone={statusTone(delta.status)}>{deltaLabels[delta.status]}</Badge>
      </div>
      <dl className="grid gap-1 text-xs sm:grid-cols-[minmax(0,5rem)_1fr] sm:gap-3">
        <dt className="font-bold text-[#4e5c73]">{copy.labelBefore}</dt>
        <dd className="min-w-0 break-words font-mono text-[#9f342d]">
          {delta.beforeType ? `${delta.beforeType} ` : ""}
          {formatSide(delta.before)}
        </dd>
        <dt className="font-bold text-[#4e5c73]">{copy.labelAfter}</dt>
        <dd className="min-w-0 break-words font-mono text-[#17664b]">
          {delta.afterType ? `${delta.afterType} ` : ""}
          {formatSide(delta.after)}
        </dd>
      </dl>
    </div>
  );
}

function DeltaNode({ delta }: { delta: ValueDelta }) {
  const changedChildren = delta.children.filter((child) => !child.collapsed);
  const unchangedChildren = delta.children.filter((child) => child.collapsed);

  if (delta.collapsed) {
    return (
      <details className="rounded-md border border-[#e3ebf5] bg-white/50 px-3 py-2">
        <summary className="cursor-pointer text-xs font-bold text-[#4e5c73] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7]">
          {fill(copy.expandUnchanged, { path: delta.path })}
        </summary>
        <div className="mt-2">
          <DeltaBody delta={delta} />
        </div>
      </details>
    );
  }

  return (
    <li
      id={`source-${encodeURIComponent(delta.path)}`}
      className="space-y-2 rounded-md border border-[#e3ebf5] bg-white/60 px-3 py-3"
    >
      <DeltaBody delta={delta} />
      {changedChildren.length ? (
        <ol className="space-y-2 border-l-2 border-[#ffc3a8] pl-3">
          {changedChildren.map((child) => (
            <DeltaNode key={child.path} delta={child} />
          ))}
        </ol>
      ) : null}
      {unchangedChildren.length ? (
        <details className="rounded-md border border-dashed border-[#c7d6e8] px-3 py-2">
          <summary className="cursor-pointer text-xs font-bold text-[#4e5c73] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7]">
            {collapsedSummary(unchangedChildren.length)}
          </summary>
          <ol className="mt-2 space-y-2">
            {unchangedChildren.map((child) => (
              <DeltaNode key={child.path} delta={child} />
            ))}
          </ol>
        </details>
      ) : null}
    </li>
  );
}

/** Render derived differences and link each finding back to its source path. */
export function ReturnDeltasView({ root }: { root: ValueDelta }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.detailsTitle}</CardTitle>
      </CardHeader>
      <ol className="space-y-2">
        <DeltaNode delta={root} />
      </ol>
    </Card>
  );
}
