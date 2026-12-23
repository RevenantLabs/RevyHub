import { copy } from "@/features/ledger-continuity/copy";
import { formatGap, formatRange } from "@/features/ledger-continuity/lib/format";
import type { NetworkReport } from "@/features/ledger-continuity/types";

function SourceLink({ network, sequence }: { network: string; sequence: string }) {
  const id = `header-${encodeURIComponent(network)}-${sequence}`;
  return <a className="underline" href={`#${id}`} onClick={() => {
    const detail = document.getElementById(id);
    if (detail instanceof HTMLDetailsElement) detail.open = true;
  }}>{copy.sequence} {sequence}</a>;
}

export function ContinuityRangesView({ networks }: { networks: NetworkReport[] }) {
  return <div className="space-y-5">{networks.map((network) =>
    <section key={network.network} aria-label={network.network} className="space-y-2">
      <h3 className="font-bold break-all">{copy.network}: {network.network}</h3>
      <ul className="space-y-2">
        {network.ranges.map((range) => <li key={`${range.from}-${range.to}`} className="rounded border border-slate-200 p-2 text-sm">
          {copy.range}: {formatRange(range.from, range.to)}. {copy.sourceRows}: {range.rows.join(", ")}. <SourceLink network={network.network} sequence={range.from} />
        </li>)}
        {network.gaps.map((gap) => <li key={`gap-${gap.after}`} className="rounded border border-amber-300 p-2 text-sm">
          {copy.gap}: {formatGap(gap.missingFrom, gap.missingTo)} ({gap.count}). {copy.sourceRows}: {gap.rows.join(", ")}. <SourceLink network={network.network} sequence={gap.after} /> → <SourceLink network={network.network} sequence={gap.before} />
        </li>)}
        {network.groups.filter((group) => group.conflict).map((group) => <li key={`conflict-${group.sequence}`} className="rounded border border-rose-300 p-2 text-sm">
          {copy.conflict}: {copy.sequence} {group.sequence}. {copy.sourceRows}: {[...group.variants.map((variant) => variant.row), ...group.duplicateRows].sort((a, b) => a - b).join(", ")}. <SourceLink network={network.network} sequence={group.sequence} />
        </li>)}
        {network.links.map((link) => <li key={`link-${link.from}`} className="rounded border border-rose-300 p-2 text-sm break-all">
          {copy.mismatch}: {link.from} → {link.to}. {copy.sourceRows}: {link.rows.join(", ")}. <SourceLink network={network.network} sequence={link.to} /><br />
          {copy.hash}: <code>{link.expected}</code><br />{copy.prevHash}: <code>{link.actual}</code>
        </li>)}
        {network.gaps.length === 0 && network.links.length === 0 && !network.groups.some((group) => group.conflict) && <li className="text-sm">{copy.noFindings}</li>}
      </ul>
    </section>)}</div>;
}
