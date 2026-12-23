import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { DataList } from "@/core/ui/DataList";
import { copy } from "@/features/settlement-delay/copy";
import { formatDelayMs, formatHash } from "@/features/settlement-delay/lib/format";
import type { DelaySeries, JoinedPayment, SettlementDelayReport } from "@/features/settlement-delay/types";

const wrapStyle = { minWidth: 0, overflowWrap: "anywhere" as const };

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
        <ol aria-label={copy.percentileCaption} className="space-y-2" style={wrapStyle}>
          {(
            [
              [copy.p50, series.percentiles.p50],
              [copy.p90, series.percentiles.p90],
              [copy.p95, series.percentiles.p95],
              [copy.p99, series.percentiles.p99]
            ] as const
          ).map(([label, value]) => (
            <li key={label} className="rounded-md border border-[#e3ebf5] p-3" style={wrapStyle}>
              <DataList
                items={[
                  { label: copy.columnPercentile, value: label },
                  { label: copy.columnDelay, value: `${value} ms`, mono: true }
                ]}
              />
            </li>
          ))}
        </ol>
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
          <ol aria-label={copy.confirmedPaymentsCaption} className="space-y-3" style={wrapStyle}>
            {confirmed.map((payment: JoinedPayment) => (
              <li
                key={payment.id}
                className="rounded-md border border-[#e3ebf5] p-3"
                style={wrapStyle}
              >
                <DataList
                  items={[
                    { label: copy.columnNetwork, value: payment.network },
                    { label: copy.columnHash, value: formatHash(payment.hash), mono: true },
                    {
                      label: copy.columnFirstDelay,
                      value: formatDelayMs(payment.firstAttemptDelayMs, payment.firstDelayValid),
                      mono: true
                    },
                    {
                      label: copy.columnLastDelay,
                      value: formatDelayMs(payment.lastAttemptDelayMs, payment.lastDelayValid),
                      mono: true
                    }
                  ]}
                />
                <a
                  href={`#${payment.id}`}
                  className="text-sm font-semibold text-[#146783] underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7]"
                >
                  {copy.openSource(payment.network, formatHash(payment.hash))}
                </a>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-[#68758a]">{copy.percentileEmpty}</p>
        )}
      </Card>
    </section>
  );
}
