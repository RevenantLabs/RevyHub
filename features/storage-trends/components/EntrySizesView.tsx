import { Badge } from "@/core/ui/Badge";
import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { copy, exclusionLabels } from "@/features/storage-trends/copy";
import { anchorId, formatByteSize, formatDurability, formatLedgerSeq } from "@/features/storage-trends/lib/format";
import type { ExcludedEntry, SnapshotMeasurement } from "@/features/storage-trends/types";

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

export function EntrySizesView({
  snapshots,
  exclusions
}: {
  snapshots: SnapshotMeasurement[];
  exclusions: ExcludedEntry[];
}) {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>{copy.entriesTitle}</CardTitle>
        </CardHeader>
        <p className="mb-4 text-xs leading-5 text-[#68758a]">{copy.entriesDescription}</p>
        {snapshots.map((snapshot) => (
          <section key={snapshot.ledgerSeq} className="mb-6 last:mb-0" aria-labelledby={`snapshot-${snapshot.ledgerSeq}`}>
            <h3 id={`snapshot-${snapshot.ledgerSeq}`} className="mb-2 text-sm font-bold text-[#172033]">
              {formatLedgerSeq(snapshot.ledgerSeq)}
            </h3>
            {snapshot.groups.length === 0 ? (
              <p className="text-sm text-[#4e5c73]">{copy.emptyResultDescription}</p>
            ) : (
              snapshot.groups.map((group) => (
                <div
                  key={`${group.contractId}-${group.durability}`}
                  className="mb-4 overflow-x-auto"
                  role="region"
                  aria-label={`${formatLedgerSeq(snapshot.ledgerSeq)} ${formatDurability(group.durability)} entries`}
                  tabIndex={0}
                  style={{ width: "100%", maxWidth: "100%", overflowX: "auto", contain: "inline-size" }}
                >
                  <p className="mb-2 font-mono text-xs text-[#4e5c73]">
                    <span style={{ wordBreak: "break-all" }}>{group.contractId}</span>
                    {" · "}
                    {formatDurability(group.durability)}
                    {" · "}
                    {formatByteSize(group.encodedBytes)}
                  </p>
                  <table className="w-full border-collapse text-left text-sm" style={{ width: "100%" }}>
                    <caption style={visuallyHidden}>
                      {formatLedgerSeq(snapshot.ledgerSeq)} {formatDurability(group.durability)} entries
                    </caption>
                    <thead>
                      <tr className="border-b border-[#e3ebf5] text-xs uppercase tracking-wide text-[#68758a]">
                        <th scope="col" className="py-2 pr-3 font-bold">
                          {copy.columnKey}
                        </th>
                        <th scope="col" className="py-2 pr-3 font-bold">
                          {copy.columnBytes}
                        </th>
                        <th scope="col" className="py-2 font-bold">
                          {copy.columnSource}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {group.entries.map((entry) => (
                        <tr key={entry.sourcePath} id={anchorId(entry.sourcePath)} className="border-b border-[#eef3f8]">
                          <th scope="row" className="py-2 pr-3 font-semibold text-[#172033]">
                            {entry.keyLabel}
                          </th>
                          <td className="py-2 pr-3 font-mono text-xs">{formatByteSize(entry.encodedBytes)}</td>
                          <td className="py-2 font-mono text-xs" style={{ whiteSpace: "nowrap" }}>
                            {entry.sourcePath}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))
            )}
          </section>
        ))}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{copy.exclusionsTitle}</CardTitle>
        </CardHeader>
        {exclusions.length === 0 ? (
          <p className="text-sm text-[#4e5c73]">{copy.exclusionsEmpty}</p>
        ) : (
          <div
            className="overflow-x-auto"
            role="region"
            aria-label={copy.exclusionsTitle}
            tabIndex={0}
            style={{ width: "100%", maxWidth: "100%", overflowX: "auto", contain: "inline-size" }}
          >
            <table className="w-full border-collapse text-left text-sm" style={{ width: "100%" }}>
              <caption style={visuallyHidden}>{copy.exclusionsTitle}</caption>
              <thead>
                <tr className="border-b border-[#e3ebf5] text-xs uppercase tracking-wide text-[#68758a]">
                  <th scope="col" className="py-2 pr-3 font-bold">
                    {copy.columnPath}
                  </th>
                  <th scope="col" className="py-2 font-bold">
                    {copy.columnReason}
                  </th>
                </tr>
              </thead>
              <tbody>
                {exclusions.map((item) => (
                  <tr key={`${item.sourcePath}-${item.reason}`} className="border-b border-[#eef3f8]">
                    <th scope="row" className="py-2 pr-3 font-mono text-xs font-semibold" style={{ whiteSpace: "nowrap" }}>
                      {item.sourcePath}
                    </th>
                    <td className="py-2">
                      <Badge tone="muted">{exclusionLabels[item.reason]}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
