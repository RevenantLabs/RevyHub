import { Card, CardDescription, CardHeader, CardTitle } from "@/core/ui/Card";
import { DataList } from "@/core/ui/DataList";
import { copy } from "@/features/fee-payer-statement/copy";
import {
  formatAccount,
  formatHash,
  formatStroops,
  sourceAnchor
} from "@/features/fee-payer-statement/lib/format";
import type { DailyFeeGroup } from "@/features/fee-payer-statement/types";

const wrapStyle = { minWidth: 0, overflowWrap: "anywhere" as const };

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
        className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7]"
        style={wrapStyle}
      >
        <ol className="space-y-3" style={wrapStyle}>
          {days.map((group) => (
            <li
              key={`${group.payer}-${group.utcDay}`}
              className="rounded-md border border-[#e3ebf5] p-3"
              style={wrapStyle}
            >
              <DataList
                items={[
                  {
                    label: copy.columnDay,
                    value: <time dateTime={group.utcDay}>{group.utcDay}</time>
                  },
                  { label: copy.columnPayer, value: formatAccount(group.payer), mono: true },
                  { label: copy.columnSuccessful, value: formatStroops(group.successfulStroops) },
                  { label: copy.columnFailed, value: formatStroops(group.failedStroops) },
                  {
                    label: copy.columnCount,
                    value: `${group.successfulCount} ${copy.successfulLabel} · ${group.failedCount} ${copy.failedLabel}`
                  }
                ]}
              />
            </li>
          ))}
        </ol>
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
