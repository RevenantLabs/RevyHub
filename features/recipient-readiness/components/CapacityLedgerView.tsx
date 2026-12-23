import { Card, CardDescription, CardHeader, CardTitle } from "@/core/ui/Card";
import { DataList } from "@/core/ui/DataList";
import { copy, verdictAdvice, verdictCopy } from "@/features/recipient-readiness/copy";
import { formatAccount, formatAmount } from "@/features/recipient-readiness/lib/format";
import type { CapacityLine } from "@/features/recipient-readiness/types";

function cell(value: string | null): string {
  return value === null ? copy.remainingUnknown : formatAmount(value);
}

/** Renders derived findings and links each one back to its source payment row. */
export function CapacityLedgerView({ rows }: { rows: readonly CapacityLine[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.ledgerTitle}</CardTitle>
        <CardDescription>{copy.ledgerHint}</CardDescription>
      </CardHeader>
      <ol className="space-y-3" aria-label={copy.ledgerCaption}>
        {rows.map((row) => (
          <li
            key={row.row}
            id={`payment-row-${row.row}`}
            className="rounded-md border border-[#e3ebf5] p-3"
            style={{ minWidth: 0, overflowWrap: "anywhere" }}
          >
            <p className="mb-2 text-sm font-extrabold text-[#172033]">
              <a
                href={`#payment-row-${row.row}`}
                className="underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7]"
                aria-label={copy.jumpToRow(row.row)}
              >
                {copy.rowHeading(row.row)}
              </a>
            </p>
            <DataList
              items={[
                { label: copy.columnDestination, value: formatAccount(row.destination), mono: true },
                { label: copy.columnAmount, value: formatAmount(row.amount) },
                { label: copy.columnVerdict, value: verdictCopy[row.verdict] },
                { label: copy.columnRemaining, value: cell(row.remainingBefore) },
                { label: copy.columnBuying, value: cell(row.buyingLiabilities) },
                { label: copy.columnShortfall, value: cell(row.shortfall) },
                { label: copy.columnAdvice, value: verdictAdvice[row.verdict] }
              ]}
            />
          </li>
        ))}
      </ol>
    </Card>
  );
}
