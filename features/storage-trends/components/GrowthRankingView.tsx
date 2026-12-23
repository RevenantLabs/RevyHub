import { Badge } from "@/core/ui/Badge";
import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { copy, kindLabels } from "@/features/storage-trends/copy";
import { anchorId, changeTone, fill, formatByteSize, formatSignedBytes } from "@/features/storage-trends/lib/format";
import type { GrowthFinding, SnapshotTotals } from "@/features/storage-trends/types";

const visuallyHidden = {
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  border: 0
} as const;

function SourceLink({
  path,
  onOpen
}: {
  path: string | null;
  onOpen?: (path: string) => void;
}) {
  if (!path) return <span>—</span>;
  return (
    <a
      href={`#${anchorId(path)}`}
      className="font-mono text-xs text-[#146783] underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8c7]"
      style={{ whiteSpace: "nowrap" }}
      onClick={() => onOpen?.(path)}
    >
      {path}
    </a>
  );
}

function FindingTable({
  title,
  empty,
  rows,
  onOpenSource
}: {
  title: string;
  empty: string;
  rows: GrowthFinding[];
  onOpenSource?: (path: string) => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      {rows.length === 0 ? (
        <p className="text-sm text-[#4e5c73]">{empty}</p>
      ) : (
        <div
          className="overflow-x-auto"
          role="region"
          aria-label={title}
          tabIndex={0}
          style={{ width: "100%", maxWidth: "100%", overflowX: "auto", contain: "inline-size" }}
        >
          <table className="w-full border-collapse text-left text-sm" style={{ width: "100%" }}>
            <caption style={visuallyHidden}>{title}</caption>
            <thead>
              <tr className="border-b border-[#e3ebf5] text-xs uppercase tracking-wide text-[#68758a]">
                <th scope="col" className="py-2 pr-3 font-bold">
                  {copy.columnKey}
                </th>
                <th scope="col" className="py-2 pr-3 font-bold">
                  {copy.columnKind}
                </th>
                <th scope="col" className="py-2 pr-3 font-bold">
                  {copy.columnBefore}
                </th>
                <th scope="col" className="py-2 pr-3 font-bold">
                  {copy.columnAfter}
                </th>
                <th scope="col" className="py-2 pr-3 font-bold">
                  {copy.columnDelta}
                </th>
                <th scope="col" className="py-2 font-bold">
                  {copy.columnSource}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={`${row.afterLedgerSeq}-${row.contractId}-${row.canonicalKey}-${row.kind}`}
                  className="border-b border-[#eef3f8]"
                >
                  <th scope="row" className="py-2 pr-3 font-semibold text-[#172033]">
                    {row.keyLabel}
                  </th>
                  <td className="py-2 pr-3">
                    <Badge tone={changeTone(row.kind)}>{kindLabels[row.kind]}</Badge>
                  </td>
                  <td className="py-2 pr-3 font-mono text-xs">
                    {row.beforeBytes === null ? "—" : formatByteSize(row.beforeBytes)}
                  </td>
                  <td className="py-2 pr-3 font-mono text-xs">
                    {row.afterBytes === null ? "—" : formatByteSize(row.afterBytes)}
                  </td>
                  <td className="py-2 pr-3 font-mono text-xs">{formatSignedBytes(row.deltaBytes)}</td>
                  <td className="py-2">
                    <SourceLink path={row.afterPath ?? row.beforePath} onOpen={onOpenSource} />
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

export function SnapshotTotalsView({ totals }: { totals: SnapshotTotals[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.totalsTitle}</CardTitle>
      </CardHeader>
      <p className="mb-4 text-xs leading-5 text-[#68758a]">{copy.totalsDescription}</p>
      <div
        className="overflow-x-auto"
        role="region"
        aria-label={copy.totalsTitle}
        tabIndex={0}
        style={{ width: "100%", maxWidth: "100%", overflowX: "auto", contain: "inline-size" }}
      >
        <table className="w-full border-collapse text-left text-sm" style={{ width: "100%" }}>
          <caption style={visuallyHidden}>{copy.totalsTitle}</caption>
          <thead>
            <tr className="border-b border-[#e3ebf5] text-xs uppercase tracking-wide text-[#68758a]">
              <th scope="col" className="py-2 pr-3 font-bold">
                {copy.columnLedger}
              </th>
              <th scope="col" className="py-2 pr-3 font-bold">
                {copy.columnComplete}
              </th>
              <th scope="col" className="py-2 pr-3 font-bold">
                {copy.columnEntries}
              </th>
              <th scope="col" className="py-2 pr-3 font-bold">
                {copy.columnBytes}
              </th>
              <th scope="col" className="py-2 font-bold">
                {copy.columnRent}
              </th>
            </tr>
          </thead>
          <tbody>
            {totals.map((row) => (
              <tr key={row.ledgerSeq} className="border-b border-[#eef3f8]">
                <th scope="row" className="py-2 pr-3 font-semibold">
                  {row.ledgerSeq}
                </th>
                <td className="py-2 pr-3">
                  <Badge tone={row.complete ? "success" : "warning"}>
                    {row.complete ? copy.completeLabel : copy.partialLabel}
                  </Badge>
                  {!row.complete && row.missingPageIndexes.length > 0 ? (
                    <p className="mt-1 text-xs text-[#9a513f]">
                      {fill(copy.missingPages, { pages: row.missingPageIndexes.join(", ") })}
                    </p>
                  ) : null}
                </td>
                <td className="py-2 pr-3 font-mono text-xs">{row.entryCount}</td>
                <td className="py-2 pr-3 font-mono text-xs">{formatByteSize(row.observedEncodedBytes)}</td>
                <td className="py-2 font-mono text-xs">
                  {row.rentEstimateStroops === null ? copy.rentAbsent : `${row.rentEstimateStroops} stroops`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export function GrowthRankingView({
  totals,
  contributors,
  findings,
  onOpenSource
}: {
  totals: SnapshotTotals[];
  contributors: GrowthFinding[];
  findings: GrowthFinding[];
  onOpenSource?: (path: string) => void;
}) {
  return (
    <div className="space-y-4">
      <SnapshotTotalsView totals={totals} />
      <FindingTable
        title={copy.contributorsTitle}
        empty={copy.contributorsEmpty}
        rows={contributors}
        onOpenSource={onOpenSource}
      />
      <FindingTable
        title={copy.findingsTitle}
        empty={copy.findingsEmpty}
        rows={findings}
        onOpenSource={onOpenSource}
      />
    </div>
  );
}
