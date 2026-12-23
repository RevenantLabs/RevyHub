import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { sourceId } from "@/features/alias-conflicts/components/ContactIdentityView";
import { copy } from "@/features/alias-conflicts/copy";
import { destinationLabel, sourceLabel } from "@/features/alias-conflicts/lib/format";
import type { AliasResult, Finding } from "@/features/alias-conflicts/types";

function Findings({ items }: { items: Finding[] }) { return <ul className="space-y-3">{items.map((item) => <li key={item.label} className="rounded border p-3 break-all"><strong>{item.label}</strong><ul className="mt-2 list-disc pl-5">{item.contacts.map((contact) => <li key={sourceId(contact)}>{contact.alias} · {destinationLabel(contact)} · <a href={`#${sourceId(contact)}`} className="underline focus:outline-2">{copy.sourceLink}: {sourceLabel(contact)}</a></li>)}</ul></li>)}</ul>; }
export function AliasCollisionsView({ result }: { result: AliasResult }) { return <div className="grid gap-4 lg:grid-cols-2">
  <Card><CardHeader><CardTitle>{copy.conflictTitle}</CardTitle></CardHeader><Findings items={result.aliasConflicts} /></Card>
  <Card><CardHeader><CardTitle>{copy.labelsTitle}</CardTitle></CardHeader><Findings items={result.destinationLabels} /></Card>
</div>; }
