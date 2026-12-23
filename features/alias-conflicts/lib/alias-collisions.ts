import type { AliasInput, AliasResult, ContactIdentity, Finding } from "@/features/alias-conflicts/types";

function groups(contacts: ContactIdentity[], key: (contact: ContactIdentity) => string, distinct: (contact: ContactIdentity) => string): Finding[] {
  const grouped = new Map<string, ContactIdentity[]>();
  for (const contact of contacts) grouped.set(key(contact), [...(grouped.get(key(contact)) ?? []), contact]);
  return [...grouped].filter(([, rows]) => new Set(rows.map(distinct)).size > 1).map(([label, rows]) => ({ label, contacts: rows }));
}

export function detectAliasCollisions(input: AliasInput): AliasResult {
  const all = [...input.first.contacts, ...input.second.contacts];
  const contacts: ContactIdentity[] = [];
  const excluded: ContactIdentity[] = [];
  const seen = new Set<string>();
  for (const contact of all) {
    const key = JSON.stringify([contact.source, contact.normalizedAlias, contact.destination]);
    if (seen.has(key)) excluded.push(contact);
    else { seen.add(key); contacts.push(contact); }
  }
  return {
    contacts,
    excluded,
    aliasConflicts: groups(contacts, (row) => row.normalizedAlias, (row) => row.destination),
    destinationLabels: groups(contacts, (row) => row.destination, (row) => row.normalizedAlias),
    incomplete: input.first.contacts.length === 0 || input.second.contacts.length === 0
  };
}
