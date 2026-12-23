import { Card, CardDescription, CardHeader, CardTitle } from "@/core/ui/Card";
import { DataList } from "@/core/ui/DataList";
import { copy } from "@/features/fee-payer-statement/copy";
import {
  formatAccount,
  formatExclusion,
  formatHash,
  formatKind,
  formatStroops,
  sourceAnchor
} from "@/features/fee-payer-statement/lib/format";
import type { PayerResolution } from "@/features/fee-payer-statement/types";

const wrapStyle = { minWidth: 0, overflowWrap: "anywhere" as const };

export function PayerResolutionView({ resolution }: { resolution: PayerResolution }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.resolutionTitle}</CardTitle>
        <CardDescription>{copy.resolutionCaption}</CardDescription>
      </CardHeader>

      <div
        role="region"
        aria-label={copy.resolutionTableLabel}
        tabIndex={0}
        className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7]"
        style={wrapStyle}
      >
        <ol className="space-y-3" style={wrapStyle}>
          {resolution.resolved.map((charge) => (
            <li
              key={charge.outerIdentity}
              className="rounded-md border border-[#e3ebf5] p-3"
              style={wrapStyle}
            >
              <DataList
                items={[
                  { label: copy.columnRow, value: String(charge.row) },
                  { label: copy.columnKind, value: formatKind(charge.kind) },
                  { label: copy.columnPayer, value: formatAccount(charge.payer), mono: true },
                  {
                    label: copy.columnInnerSource,
                    value: formatAccount(charge.innerSource),
                    mono: true
                  },
                  {
                    label: copy.columnOuter,
                    value: formatHash(charge.outerIdentity),
                    mono: true
                  },
                  { label: copy.columnFee, value: formatStroops(charge.feeCharged) },
                  {
                    label: copy.columnStatus,
                    value: charge.successful ? copy.successfulLabel : copy.failedLabel
                  }
                ]}
              />
            </li>
          ))}
        </ol>
      </div>

      <h3 className="mt-5 text-sm font-bold text-[#172033]">{copy.exclusionsTitle}</h3>
      {resolution.exclusions.length ? (
        <ul className="mt-2 space-y-2 text-sm leading-6 text-[#4e5c73]">
          {resolution.exclusions.map((exclusion) => (
            <li key={`${exclusion.row}-${exclusion.outerIdentity}`}>{formatExclusion(exclusion)}</li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-[#4e5c73]">{copy.exclusionsEmpty}</p>
      )}

      <h3 className="mt-5 text-sm font-bold text-[#172033]">{copy.sourceRowsTitle}</h3>
      <p className="mt-1 text-sm text-[#4e5c73]">{copy.sourceRowsCaption}</p>
      <ol className="mt-3 space-y-2 text-sm">
        {resolution.normalized.map((record) => (
          <li key={record.row} id={sourceAnchor(record.row)} className="rounded-md bg-white/60 p-3">
            <p className="font-bold text-[#172033]">
              {copy.columnRow} {record.row} · {formatKind(record.kind)}
            </p>
            <p className="font-mono text-xs text-[#4e5c73]" style={{ overflowWrap: "anywhere" }}>
              {copy.columnHash}: {record.hash}
            </p>
            <p className="font-mono text-xs text-[#4e5c73]" style={{ overflowWrap: "anywhere" }}>
              {copy.columnOuter}: {record.outerIdentity ?? copy.unknownValue}
            </p>
          </li>
        ))}
      </ol>
    </Card>
  );
}
