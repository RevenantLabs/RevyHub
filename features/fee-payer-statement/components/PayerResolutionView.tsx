import { Card, CardDescription, CardHeader, CardTitle } from "@/core/ui/Card";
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
        className="overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7]"
      >
        <table className="min-w-[40rem] w-full text-left text-sm">
          <caption className="sr-only">{copy.resolutionCaption}</caption>
          <thead>
            <tr className="border-b border-[#e3ebf5] text-xs uppercase tracking-wide text-[#4e5c73]">
              <th scope="col" className="py-2 pr-3">
                {copy.columnRow}
              </th>
              <th scope="col" className="py-2 pr-3">
                {copy.columnKind}
              </th>
              <th scope="col" className="py-2 pr-3">
                {copy.columnPayer}
              </th>
              <th scope="col" className="py-2 pr-3">
                {copy.columnInnerSource}
              </th>
              <th scope="col" className="py-2 pr-3">
                {copy.columnOuter}
              </th>
              <th scope="col" className="py-2 pr-3">
                {copy.columnFee}
              </th>
              <th scope="col" className="py-2">
                {copy.columnStatus}
              </th>
            </tr>
          </thead>
          <tbody>
            {resolution.resolved.map((charge) => (
              <tr key={charge.outerIdentity} className="border-b border-[#e3ebf5]">
                <td className="py-2 pr-3">{charge.row}</td>
                <td className="py-2 pr-3">{formatKind(charge.kind)}</td>
                <td className="py-2 pr-3 font-mono text-xs">{formatAccount(charge.payer)}</td>
                <td className="py-2 pr-3 font-mono text-xs">{formatAccount(charge.innerSource)}</td>
                <td className="py-2 pr-3 font-mono text-xs">{formatHash(charge.outerIdentity)}</td>
                <td className="py-2 pr-3">{formatStroops(charge.feeCharged)}</td>
                <td className="py-2">
                  {charge.successful ? copy.successfulLabel : copy.failedLabel}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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
            <p className="font-mono text-xs text-[#4e5c73]">
              {copy.columnHash}: {record.hash}
            </p>
            <p className="font-mono text-xs text-[#4e5c73]">
              {copy.columnOuter}: {record.outerIdentity ?? copy.unknownValue}
            </p>
          </li>
        ))}
      </ol>
    </Card>
  );
}
