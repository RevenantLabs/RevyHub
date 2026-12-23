import { copy, errorCopy, issueCopy } from "@/features/payout-duplicates/copy";
import type { ReviewFailure } from "@/features/payout-duplicates/types";

export function ValidationIssues({ failure }: { failure: ReviewFailure }) {
  const summary = errorCopy[failure.code];

  return (
    <div role="alert" className="space-y-3 rounded-lg border border-[#ff9a8b]/75 bg-[#fff0ee] p-4">
      <p className="text-sm font-extrabold text-[#9f342d]">{summary.title}</p>
      <p className="text-sm text-[#4e5c73]">{summary.description}</p>
      {failure.issues.length > 0 ? (
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-[#9f342d]">{copy.issuesTitle}</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#172033]">
            {failure.issues.map((issue) => (
              <li key={`${issue.path}:${issue.code}`}>
                <span className="font-mono text-xs">{issue.path}</span>
                {": "}
                {issueCopy(issue.code)}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
