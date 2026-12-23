import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { copy, incompleteLabels } from "@/features/response-shapes/copy";
import { formatSampleList } from "@/features/response-shapes/lib/format";
import { ShapeFindingRows } from "@/features/response-shapes/components/ShapeFindingRows";
import type { ComparisonReport } from "@/features/response-shapes/types";

/** Renders derived findings and links each one back to source sample ids. */
export function ShapeComparisonView({ report }: { report: ComparisonReport }) {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>{copy.comparisonTitle}</CardTitle>
        </CardHeader>
        <ShapeFindingRows findings={report.findings} />
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{copy.incompleteListTitle}</CardTitle>
        </CardHeader>
        {report.incomplete.length === 0 ? (
          <p className="text-sm text-[#4e5c73]">{copy.noIncomplete}</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {report.incomplete.map((item, index) => (
              <li key={`${item.endpoint}-${item.reason}-${item.path ?? ""}-${index}`}>
                <span className="font-mono text-xs">{item.endpoint}</span>
                {": "}
                {incompleteLabels[item.reason]}
                {item.path ? ` (${item.path})` : ""}
                {". "}
                {copy.columnSamples}: {formatSampleList(item.sampleIds)}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
