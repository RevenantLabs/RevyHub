import { Badge } from "@/core/ui/Badge";
import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { DataList } from "@/core/ui/DataList";
import { copy } from "@/features/settlement-delay/copy";
import {
  formatExclusions,
  formatHash,
  formatJoinStatus,
  formatRetryTimestamps
} from "@/features/settlement-delay/lib/format";
import type { JoinedPayment } from "@/features/settlement-delay/types";

const wrapStyle = { minWidth: 0, overflowWrap: "anywhere" as const };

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
        <ol aria-label={copy.joinCaption} className="space-y-3" style={wrapStyle}>
          {payments.map((payment) => (
            <li
              key={payment.id}
              id={payment.id}
              tabIndex={-1}
              className="rounded-md border border-[#e3ebf5] p-3"
              style={wrapStyle}
            >
              <p className="mb-2 text-sm font-semibold text-[#172033]">
                {payment.network} · {formatHash(payment.hash)}
              </p>
              <p className="mb-2">
                <Badge tone={statusTone(payment.status)}>{formatJoinStatus(payment.status)}</Badge>
              </p>
              <DataList
                items={[
                  {
                    label: copy.columnRetries,
                    value: formatRetryTimestamps(payment.submissions.map((row) => row.submittedAt)),
                    mono: true
                  },
                  {
                    label: copy.columnConfirmation,
                    value: payment.confirmation?.confirmedAt ?? copy.noConfirmation,
                    mono: true
                  },
                  {
                    label: copy.columnLedger,
                    value: payment.confirmation?.ledger ?? copy.noLedger,
                    mono: true
                  },
                  {
                    label: copy.columnIssuer,
                    value: payment.assetIssuers.length
                      ? payment.assetIssuers.map((issuer) => formatHash(issuer)).join(", ")
                      : copy.noIssuer,
                    mono: true
                  },
                  { label: copy.columnExclusions, value: formatExclusions(payment.exclusions) }
                ]}
              />
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-sm text-[#68758a]">{copy.joinEmpty}</p>
      )}
    </Card>
  );
}
