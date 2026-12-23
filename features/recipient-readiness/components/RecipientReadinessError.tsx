import { StatusMessage } from "@/core/ui/StatusMessage";
import { errorCopy } from "@/features/recipient-readiness/copy";
import { describeError } from "@/features/recipient-readiness/lib/format";
import type {
  RecipientReadinessErrorCode,
  ValidationIssue
} from "@/features/recipient-readiness/types";

export function RecipientReadinessError({
  code,
  issues
}: {
  code: RecipientReadinessErrorCode;
  issues: readonly ValidationIssue[];
}) {
  return (
    <StatusMessage
      type="error"
      title={errorCopy[code].title}
      description={describeError(code, issues)}
    />
  );
}
