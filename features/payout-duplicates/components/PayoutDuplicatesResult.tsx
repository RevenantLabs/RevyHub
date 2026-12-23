import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { DataList } from "@/core/ui/DataList";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { BatchOverlapView } from "@/features/payout-duplicates/components/BatchOverlapView";
import { PayoutFingerprintView } from "@/features/payout-duplicates/components/PayoutFingerprintView";
import { SummaryDetailTabs } from "@/features/payout-duplicates/components/SummaryDetailTabs";
import { copy } from "@/features/payout-duplicates/copy";
import { formatNetwork } from "@/features/payout-duplicates/lib/format";
import type { ReviewResult } from "@/features/payout-duplicates/types";

export function PayoutDuplicatesResult({ result }: { result: ReviewResult }) {
  const summary = (
    <div className="space-y-4">
      <StatusMessage
        type={result.overlap.referenceConflicts.length ? "warning" : "success"}
        title={copy.resultTitle}
        description={`${copy.exactCountLabel}: ${result.overlap.exactMatches.length}. ${copy.conflictCountLabel}: ${result.overlap.referenceConflicts.length}. ${copy.repeatCountLabel}: ${result.overlap.intentionalRepeats.length}.`}
      />
      <DataList
        items={[
          { label: copy.networkLabel, value: formatNetwork(result.network) },
          { label: copy.retainedRowsLabel, value: String(result.overlap.retainedRowCount) },
          { label: copy.exactCountLabel, value: String(result.overlap.exactMatches.length) },
          { label: copy.conflictCountLabel, value: String(result.overlap.referenceConflicts.length) },
          { label: copy.repeatCountLabel, value: String(result.overlap.intentionalRepeats.length) }
        ]}
      />
      <BatchOverlapView overlap={result.overlap} />
    </div>
  );

  const detail = (
    <div className="space-y-5">
      <PayoutFingerprintView fingerprints={result.fingerprints} />
    </div>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.resultTitle}</CardTitle>
      </CardHeader>
      <SummaryDetailTabs summary={summary} detail={detail} />
    </Card>
  );
}
