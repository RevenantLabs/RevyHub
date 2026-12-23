import type { ContactIdentity } from "@/features/alias-conflicts/types";
import { copy } from "@/features/alias-conflicts/copy";

export function sourceLabel(contact: ContactIdentity) { return copy.sourceReference(contact.source, contact.row); }
export function destinationLabel(contact: ContactIdentity) { return `${contact.network} · ${contact.baseAddress}${contact.muxedId === null ? "" : ` · ${copy.muxedReference(contact.muxedId)}`}`; }
