import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { ContactIdentityView } from "@/features/alias-conflicts/components/ContactIdentityView";
import { AliasCollisionsView } from "@/features/alias-conflicts/components/AliasCollisionsView";
import { copy } from "@/features/alias-conflicts/copy";
import type { AliasResult } from "@/features/alias-conflicts/types";

export function AliasConflictsResult({ result }: { result: AliasResult }) {
  const noFindings = result.aliasConflicts.length === 0 && result.destinationLabels.length === 0;
  return <div className="space-y-4">
    <Card><CardHeader><CardTitle>{copy.resultTitle}</CardTitle></CardHeader>
      <p aria-live="polite">{result.incomplete ? copy.statusIncomplete : noFindings ? copy.statusEmpty : copy.statusFindings}</p>
      <ul className="mt-3 list-disc pl-5">
        <li>{copy.conflictCount}: {result.aliasConflicts.length}</li><li>{copy.labelCount}: {result.destinationLabels.length}</li><li>{copy.parsedCount}: {result.contacts.length}</li><li>{copy.excludedCount}: {result.excluded.length}</li>
      </ul>
      {result.incomplete ? <p className="mt-3 font-semibold">{copy.incompleteTitle}: {copy.incompleteDescription}</p> : noFindings ? <p className="mt-3">{copy.noFindings}</p> : null}
    </Card>
    <ContactIdentityView result={result} />
    <AliasCollisionsView result={result} />
  </div>;
}
