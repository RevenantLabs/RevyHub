import { Card, CardDescription, CardHeader, CardTitle } from "@/core/ui/Card";
import { DataList } from "@/core/ui/DataList";
import { copy, joinCopy } from "@/features/recipient-readiness/copy";
import { formatAccount, formatAmount } from "@/features/recipient-readiness/lib/format";
import type { IndexedPayment } from "@/features/recipient-readiness/types";

function trustlineLabel(row: IndexedPayment): string {
  if (row.joinKind === "issuer") return copy.joinIssuer;
  if (row.joinKind === "missing_snapshot") return copy.joinMissingSnapshot;
  if (!row.trustline) return copy.joinNone;
  return `${row.trustline.assetCode} · ${formatAmount(row.trustline.balance)} / ${formatAmount(row.trustline.limit)}`;
}

/** Inspects the first-step join of each payment to its destination and trustline. */
export function RecipientIndexView({ rows }: { rows: readonly IndexedPayment[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.indexTitle}</CardTitle>
        <CardDescription>{copy.indexHint}</CardDescription>
      </CardHeader>
      <ol className="space-y-3" aria-label={copy.indexCaption}>
        {rows.map((row) => (
          <li
            key={row.row}
            className="rounded-md border border-[#e3ebf5] p-3"
            style={{ minWidth: 0, overflowWrap: "anywhere" }}
          >
            <p className="mb-2 text-sm font-extrabold text-[#172033]">{copy.rowHeading(row.row)}</p>
            <DataList
              items={[
                { label: copy.columnDestination, value: formatAccount(row.destination), mono: true },
                { label: copy.columnAmount, value: formatAmount(row.amount) },
                { label: copy.columnJoin, value: joinCopy[row.joinKind] },
                { label: copy.columnTrustline, value: trustlineLabel(row) }
              ]}
            />
          </li>
        ))}
      </ol>
    </Card>
  );
}
