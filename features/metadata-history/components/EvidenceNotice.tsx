import { StatusMessage } from "@/core/ui/StatusMessage";
import { copy } from "@/features/metadata-history/copy";
import { formatIncompleteReason } from "@/features/metadata-history/lib/format";
import type { MetadataHistoryResult } from "@/features/metadata-history/types";

export function EvidenceNotice({ result }: { result: MetadataHistoryResult }) {
  if (result.kind === "empty") {
    return (
      <StatusMessage
        type="info"
        title={copy.emptyResultTitle}
        description={copy.emptyResultDescription}
      />
    );
  }

  if (result.kind === "incomplete") {
    return (
      <StatusMessage
        type="warning"
        title={copy.incompleteTitle}
        description={
          <div className="space-y-2">
            <p>{copy.incompleteDescription}</p>
            <ul className="list-disc pl-5">
              {result.incompleteReasons.map((reason) => (
                <li key={reason}>{formatIncompleteReason(reason)}</li>
              ))}
            </ul>
          </div>
        }
      />
    );
  }

  return <StatusMessage type="success" title={copy.changesTitle} description={copy.verificationNote} />;
}
