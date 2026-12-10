"use client";

import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { copy } from "@/features/ttl-extension-cost-comparator/copy";
import {
  formatMetricValue,
  formatSignedMetricDelta,
} from "@/features/ttl-extension-cost-comparator/lib/format";
import type { MetricDeltaRow } from "@/features/ttl-extension-cost-comparator/types";

export function TtlCostComparison({
  metrics,
}: {
  metrics: readonly MetricDeltaRow[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.metricsTitle}</CardTitle>
      </CardHeader>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-zinc-800 text-zinc-400">
            <tr>
              <th className="py-2 pr-3">Metric</th>
              <th className="py-2 pr-3">Baseline</th>
              <th className="py-2 pr-3">Candidate</th>
              <th className="py-2">Delta</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/70 text-zinc-200">
            {metrics.map((row) => (
              <tr key={row.metricId}>
                <td className="py-2 pr-3 font-medium">{row.label}</td>
                <td className="py-2 pr-3 font-mono">
                  {formatMetricValue(row.baselineValue, row.unit)}
                </td>
                <td className="py-2 pr-3 font-mono">
                  {formatMetricValue(row.candidateValue, row.unit)}
                </td>
                <td className="py-2 font-mono">
                  {formatSignedMetricDelta(row.deltaValue, row.unit)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
