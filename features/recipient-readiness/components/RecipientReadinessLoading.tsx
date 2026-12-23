import { Card } from "@/core/ui/Card";
import { SkeletonRows } from "@/core/ui/Skeleton";
import { StatusMessage } from "@/core/ui/StatusMessage";
import { copy } from "@/features/recipient-readiness/copy";

export function RecipientReadinessLoading() {
  return (
    <Card>
      <StatusMessage
        type="info"
        title={copy.loadingTitle}
        description={copy.loadingDescription}
      />
      <SkeletonRows rows={4} className="mt-4" />
    </Card>
  );
}
