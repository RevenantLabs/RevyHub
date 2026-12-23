import { Badge } from "@/core/ui/Badge";
import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { copy } from "@/features/settlement-delay/copy";
import {
  formatExclusions,
  formatHash,
  formatJoinStatus,
  formatRetryTimestamps
} from "@/features/settlement-delay/lib/format";
import type { JoinedPayment } from "@/features/settlement-delay/types";

function statusTone(status: JoinedPayment["status"]): "success" | "warning" | "danger" {
  if (status === "confirmed") return "success";
  if (status === "missing_confirmation") return "warning";
  return "danger";
}

export function ConfirmationJoinView({ payments }: { payments: readonly JoinedPayment[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.joinTitle}</CardTitle>
      </CardHeader>

      {payments.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[56rem] border-collapse text-left text-sm">
            <caption className="sr-only">{copy.joinCaption}</caption>
            <thead>
              <tr className="border-b border-[#e3ebf5]">
                <th scope="col" className="py-2 pr-4 font-bold text-[#4e5c73]">
                  {copy.columnNetwork}
                </th>
                <th scope="col" className="py-2 pr-4 font-bold text-[#4e5c73]">
                  {copy.columnHash}
                </th>
                <th scope="col" className="py-2 pr-4 font-bold text-[#4e5c73]">
                  {copy.columnStatus}
                </th>
                <th scope="col" className="py-2 pr-4 font-bold text-[#4e5c73]">
                  {copy.columnRetries}
                </th>
                <th scope="col" className="py-2 pr-4 font-bold text-[#4e5c73]">
                  {copy.columnConfirmation}
                </th>
                <th scope="col" className="py-2 pr-4 font-bold text-[#4e5c73]">
                  {copy.columnLedger}
                </th>
                <th scope="col" className="py-2 pr-4 font-bold text-[#4e5c73]">
                  {copy.columnIssuer}
                </th>
                <th scope="col" className="py-2 font-bold text-[#4e5c73]">
                  {copy.columnExclusions}
                </th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr
                  key={payment.id}
                  id={payment.id}
                  className="border-b border-[#f0f4f9] last:border-0"
                  tabIndex={-1}
                >
                  <th scope="row" className="py-3 pr-4 font-semibold text-[#172033]">
                    {payment.network}
                  </th>
                  <td className="py-3 pr-4 font-mono text-xs text-[#172033]">
                    {formatHash(payment.hash)}
                  </td>
                  <td className="py-3 pr-4">
                    <Badge tone={statusTone(payment.status)}>{formatJoinStatus(payment.status)}</Badge>
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs text-[#4e5c73]">
                    {formatRetryTimestamps(payment.submissions.map((row) => row.submittedAt))}
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs text-[#4e5c73]">
                    {payment.confirmation?.confirmedAt ?? copy.noConfirmation}
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs text-[#4e5c73]">
                    {payment.confirmation?.ledger ?? copy.noLedger}
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs text-[#4e5c73]">
                    {payment.assetIssuers.length
                      ? payment.assetIssuers.map((issuer) => formatHash(issuer)).join(", ")
                      : copy.noIssuer}
                  </td>
                  <td className="py-3 text-[#4e5c73]">{formatExclusions(payment.exclusions)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm text-[#68758a]">{copy.joinEmpty}</p>
      )}
    </Card>
  );
}
