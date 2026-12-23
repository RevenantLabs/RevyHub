import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { copy } from "@/features/alias-conflicts/copy";
import { destinationLabel, sourceLabel } from "@/features/alias-conflicts/lib/format";
import type { AliasResult, ContactIdentity } from "@/features/alias-conflicts/types";

export const sourceId = (contact: ContactIdentity) => `alias-source-${contact.source}-${contact.row}`;
export function ContactIdentityView({ result }: { result: AliasResult }) {
  return <Card><CardHeader><CardTitle>{copy.sourceTitle}</CardTitle></CardHeader>
    <ol className="space-y-3">{result.contacts.map((contact) => <li id={sourceId(contact)} key={sourceId(contact)} tabIndex={-1} className="break-all rounded border p-3 focus:outline-2">
      <strong>{sourceLabel(contact)}</strong> · {contact.alias} · {copy.normalizedAlias}: {contact.normalizedAlias} · {copy.importedAddress}: {contact.address} · {destinationLabel(contact)}{contact.assetIssuer ? ` · ${copy.assetIssuer}: ${contact.assetIssuer}` : null}
    </li>)}</ol>
    {result.excluded.length ? <section className="mt-4"><h3 className="font-bold">{copy.excludedTitle}</h3><ul>{result.excluded.map((contact) => <li key={sourceId(contact)}>{sourceLabel(contact)} · {contact.alias} · {copy.duplicateReason}</li>)}</ul></section> : null}
  </Card>;
}
