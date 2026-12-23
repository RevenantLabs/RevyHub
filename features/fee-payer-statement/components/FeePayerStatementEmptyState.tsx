import { Receipt } from "lucide-react";
import { EmptyState } from "@/core/ui/EmptyState";
import { copy } from "@/features/fee-payer-statement/copy";
import { SampleGuide } from "@/features/fee-payer-statement/components/SampleGuide";

export function FeePayerStatementEmptyState() {
  return (
    <div className="space-y-5">
      <EmptyState icon={Receipt} title={copy.emptyTitle} description={copy.emptyDescription} />
      <SampleGuide />
    </div>
  );
}
