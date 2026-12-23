import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { DataList } from "@/core/ui/DataList";
import { copy } from "@/features/settlement-delay/copy";
import { formatDelayMs, formatHash } from "@/features/settlement-delay/lib/format";
import type { DelaySeries, JoinedPayment, SettlementDelayReport } from "@/features/settlement-delay/types";

function PercentileTable({
  title,
  series,
  sampleLabel
}: {
  title: string;
  series: DelaySeries;
  sampleLabel: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      {series.percentiles ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[20rem] border-collapse text-left text-sm">
            <caption className="sr-only">{copy.percentileCaption}</caption>
            <thead>
              <tr className="border-b border-[#e3ebf5]">
                <th scope="col" className="py-2 pr-4 font-bold text-[#4e5c73]">
                  {copy.columnPercentile}
                </th>
                <th scope="col" className="py-2 font-bold text-[#4e5c73]">
                  {copy.columnDelay}
                </th>
              </tr>
            </thead>
            <tbody>
              {(
                [
                  [copy.p50, series.percentiles.p50],
                  [copy.p90, series.percentiles.p90],
                  [copy.p95, series.percentiles.p95],
                  [copy.p99, series.percentiles.p99]
                ] as const
              ).map(([label, value]) => (
                <tr key={label} className="border-b border-[#f0f4f9] last:border-0">
                  <th scope="row" className="py-3 pr-4 font-semibold text-[#172033]">
                    {label}
                  </th>
                  <td className="py-3 font-mono text-xs text-[#172033]">{value} ms</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm text-[#68758a]">{copy.percentileEmpty}</p>
      )}
      <DataList className="mt-3" items={[{ label: sampleLabel, value: String(series.sampleSize) }]} />
    </Card>
  );
}

export function DelayStatisticsView({
  report,
  sourceLabel
}: {
  report: SettlementDelayReport;
  sourceLabel: string;
}) {
  const confirmed = report.payments.filter((payment) => payment.status === "confirmed");

  return (
    <section id="settlement-delay-summary" aria-label={copy.summaryTitle} className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>{copy.summaryTitle}</CardTitle>
        </CardHeader>
        <DataList
          items={[
            { label: copy.summaryConfirmed, value: String(report.statistics.confirmedCount) },
            {
              label: copy.summaryFirstSample,
              value: String(report.statistics.firstAttempt.sampleSize)
            },
            {
              label: copy.summaryLastSample,
              value: String(report.statistics.lastAttempt.sampleSize)
            },
            { label: copy.summaryIncomplete, value: String(report.incompleteCount) },
            { label: copy.summaryInvalidDurations, value: String(report.invalidDurationCount) },
            { label: copy.summarySource, value: sourceLabel }
          ]}
        />
      </Card>

      <PercentileTable
        title={copy.firstSeriesTitle}
        series={report.statistics.firstAttempt}
        sampleLabel={copy.summaryFirstSample}
      />
      <PercentileTable
        title={copy.lastSeriesTitle}
        series={report.statistics.lastAttempt}
        sampleLabel={copy.summaryLastSample}
      />

      <Card>
        <CardHeader>
          <CardTitle>{copy.confirmedPaymentsTitle}</CardTitle>
        </CardHeader>
        {confirmed.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
              <caption className="sr-only">{copy.confirmedPaymentsCaption}</caption>
              <thead>
                <tr className="border-b border-[#e3ebf5]">
                  <th scope="col" className="py-2 pr-4 font-bold text-[#4e5c73]">
                    {copy.columnNetwork}
                  </th>
                  <th scope="col" className="py-2 pr-4 font-bold text-[#4e5c73]">
                    {copy.columnHash}
                  </th>
                  <th scope="col" className="py-2 pr-4 font-bold text-[#4e5c73]">
                    {copy.columnFirstDelay}
                  </th>
                  <th scope="col" className="py-2 pr-4 font-bold text-[#4e5c73]">
                    {copy.columnLastDelay}
                  </th>
                  <th scope="col" className="py-2 font-bold text-[#4e5c73]">
                    {copy.columnSource}
                  </th>
                </tr>
              </thead>
              <tbody>
                {confirmed.map((payment: JoinedPayment) => (
                  <tr key={payment.id} className="border-b border-[#f0f4f9] last:border-0">
                    <th scope="row" className="py-3 pr-4 font-semibold text-[#172033]">
                      {payment.network}
                    </th>
                    <td className="py-3 pr-4 font-mono text-xs text-[#172033]">
                      {formatHash(payment.hash)}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-[#4e5c73]">
                      {formatDelayMs(payment.firstAttemptDelayMs, payment.firstDelayValid)}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-[#4e5c73]">
                      {formatDelayMs(payment.lastAttemptDelayMs, payment.lastDelayValid)}
                    </td>
                    <td className="py-3">
                      <a
                        href={`#${payment.id}`}
                        className="text-sm font-semibold text-[#146783] underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7]"
                      >
                        {copy.openSource(payment.network, formatHash(payment.hash))}
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-[#68758a]">{copy.percentileEmpty}</p>
        )}
      </Card>
    </section>
  );
}
