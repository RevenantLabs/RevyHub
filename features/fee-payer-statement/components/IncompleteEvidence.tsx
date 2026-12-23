import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { copy } from "@/features/fee-payer-statement/copy";
import { formatHash, formatIncompleteReasons } from "@/features/fee-payer-statement/lib/format";
import type { IncompleteRecord } from "@/features/fee-payer-statement/types";

export function IncompleteEvidence({ records }: { records: IncompleteRecord[] }) {
  if (!records.length) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.incompleteTitle}</CardTitle>
      </CardHeader>
      <StatusMessage
        type="warning"
        title={copy.incompleteTitle}
        description={copy.incompleteDescription}
      />
      <ul className="mt-4 space-y-3 text-sm leading-6 text-[#172033]">
        {records.map((record) => (
          <li key={`${record.row}-${record.hash ?? "none"}`}>
            <p className="font-bold">
              {copy.rowFieldReference(record.row, "fee_charged")} · {formatHash(record.hash)}
            </p>
            <p className="text-[#4e5c73]">{formatIncompleteReasons(record.reasons)}</p>
          </li>
        ))}
      </ul>
    </Card>
  );
}
