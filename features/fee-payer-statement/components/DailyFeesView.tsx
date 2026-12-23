import { Card, CardDescription, CardHeader, CardTitle } from "@/core/ui/Card";
import { copy } from "@/features/fee-payer-statement/copy";
import {
  formatAccount,
  formatHash,
  formatStroops,
  sourceAnchor
} from "@/features/fee-payer-statement/lib/format";
import type { DailyFeeGroup } from "@/features/fee-payer-statement/types";

export function DailyFeesView({ days }: { days: DailyFeeGroup[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.dailyTitle}</CardTitle>
        <CardDescription>{copy.dailyCaption}</CardDescription>
      </CardHeader>

      <div
        role="region"
        aria-label={copy.dailyTableLabel}
        tabIndex={0}
        className="overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7]"
      >
        <table className="min-w-[40rem] w-full text-left text-sm">
          <caption className="sr-only">{copy.dailyCaption}</caption>
          <thead>
            <tr className="border-b border-[#e3ebf5] text-xs uppercase tracking-wide text-[#4e5c73]">
              <th scope="col" className="py-2 pr-3">
                {copy.columnDay}
              </th>
              <th scope="col" className="py-2 pr-3">
                {copy.columnPayer}
              </th>
              <th scope="col" className="py-2 pr-3">
                {copy.columnSuccessful}
              </th>
              <th scope="col" className="py-2 pr-3">
                {copy.columnFailed}
              </th>
              <th scope="col" className="py-2">
                {copy.columnCount}
              </th>
            </tr>
          </thead>
          <tbody>
            {days.map((group) => (
              <tr key={`${group.payer}-${group.utcDay}`} className="border-b border-[#e3ebf5]">
                <td className="py-2 pr-3">
                  <time dateTime={group.utcDay}>{group.utcDay}</time>
                </td>
                <td className="py-2 pr-3 font-mono text-xs">{formatAccount(group.payer)}</td>
                <td className="py-2 pr-3">{formatStroops(group.successfulStroops)}</td>
                <td className="py-2 pr-3">{formatStroops(group.failedStroops)}</td>
                <td className="py-2">
                  {group.successfulCount} {copy.successfulLabel} · {group.failedCount}{" "}
                  {copy.failedLabel}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-5 space-y-4">
        {days.map((group) => (
          <section key={`${group.payer}-${group.utcDay}-detail`}>
            <h3 className="text-sm font-bold text-[#172033]">
              {copy.dailyDetailTitle}: {group.utcDay} · {formatAccount(group.payer)}
            </h3>
            <ul className="mt-2 space-y-2 text-sm">
              {group.items.map((item) => (
                <li key={`${item.outerIdentity}-${item.row}`}>
                  <a
                    href={`#${sourceAnchor(item.row)}`}
                    className="font-semibold text-[#146783] underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7]"
                  >
                    {copy.linkToSource(item.row)}
                  </a>
                  <span className="text-[#4e5c73]">
                    {" "}
                    · {formatHash(item.hash)} · {formatStroops(item.feeCharged)} ·{" "}
                    {item.successful ? copy.successfulLabel : copy.failedLabel}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Card>
  );
}
