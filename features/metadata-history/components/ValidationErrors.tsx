import { errorCopy } from "@/features/metadata-history/copy";
import { formatIssue } from "@/features/metadata-history/lib/format";
import type {
  MetadataHistoryErrorCode,
  MetadataHistoryErrorDetail
} from "@/features/metadata-history/types";

export function ValidationErrors({
  code,
  detail
}: {
  code: MetadataHistoryErrorCode;
  detail?: MetadataHistoryErrorDetail;
}) {
  const issues = detail?.issues ?? [];

  return (
    <div className="space-y-2">
      <p className="text-sm text-[#4e5c73]">{errorCopy[code].description}</p>
      {issues.length > 0 ? (
        <ul className="list-disc space-y-1 pl-5 text-sm text-[#9f342d]">
          {issues.map((item) => (
            <li key={`${item.code}:${item.path}:${item.line ?? ""}:${item.field ?? ""}`}>
              {formatIssue(item)}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
