"use client";

import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { copy } from "@/features/sponsorship-transfer-impact-auditor/copy";
import {
  formatAccountShort,
  formatSignedReserveUnits,
  formatSignedStroopsToXlm,
} from "@/features/sponsorship-transfer-impact-auditor/lib/format";
import type { AccountReserveImpact } from "@/features/sponsorship-transfer-impact-auditor/types";

export function ReserveImpactTotals({
  impacts,
}: {
  impacts: readonly AccountReserveImpact[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.totalsTitle}</CardTitle>
      </CardHeader>
      {impacts.length === 0 ? (
        <p className="text-sm text-zinc-400">
          No sponsor accounts hold reserve units in either snapshot.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-800 text-zinc-400">
              <tr>
                <th className="py-2 pr-3">Sponsor account</th>
                <th className="py-2 pr-3">Before units</th>
                <th className="py-2 pr-3">After units</th>
                <th className="py-2 pr-3">Net units</th>
                <th className="py-2">Net XLM</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70 text-zinc-200">
              {impacts.map((row) => (
                <tr key={row.accountId}>
                  <td className="py-2 pr-3 font-mono" title={row.accountId}>
                    {formatAccountShort(row.accountId)}
                  </td>
                  <td className="py-2 pr-3">{row.beforeUnits}</td>
                  <td className="py-2 pr-3">{row.afterUnits}</td>
                  <td className="py-2 pr-3">
                    {formatSignedReserveUnits(row.deltaUnits)}
                  </td>
                  <td className="py-2 font-mono">
                    {formatSignedStroopsToXlm(row.deltaStroops)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
