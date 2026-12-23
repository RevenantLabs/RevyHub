import { Badge } from "@/core/ui/Badge";
import { copy, kindLabels } from "@/features/response-shapes/copy";
import { fill, findingTone, formatSampleList, formatTypes } from "@/features/response-shapes/lib/format";
import type { ShapeFinding } from "@/features/response-shapes/types";

export function ShapeFindingRows({ findings }: { findings: ShapeFinding[] }) {
  if (!findings.length) {
    return <p className="text-sm text-[#4e5c73]">{copy.comparisonEmpty}</p>;
  }

  return (
    <div className="overflow-x-auto" tabIndex={0}>
      <table className="min-w-full text-left text-sm">
        <caption className="sr-only">{copy.comparisonTitle}</caption>
        <thead>
          <tr className="border-b border-[#e3ebf5] text-xs uppercase tracking-wide text-[#68758a]">
            <th scope="col" className="py-2 pr-3 font-bold">
              {copy.columnKind}
            </th>
            <th scope="col" className="py-2 pr-3 font-bold">
              {copy.columnEndpoint}
            </th>
            <th scope="col" className="py-2 pr-3 font-bold">
              {copy.columnPath}
            </th>
            <th scope="col" className="py-2 pr-3 font-bold">
              {copy.columnBaseline}
            </th>
            <th scope="col" className="py-2 pr-3 font-bold">
              {copy.columnCandidate}
            </th>
            <th scope="col" className="py-2 font-bold">
              {copy.columnSamples}
            </th>
          </tr>
        </thead>
        <tbody>
          {findings.map((finding) => (
            <tr key={`${finding.kind}:${finding.endpoint}:${finding.path}`} className="border-b border-[#e3ebf5] align-top">
              <td className="py-3 pr-3">
                <Badge tone={findingTone(finding.kind)}>{kindLabels[finding.kind]}</Badge>
              </td>
              <td className="py-3 pr-3 font-mono text-xs">{finding.endpoint}</td>
              <td className="py-3 pr-3 font-mono text-xs">{finding.path}</td>
              <td className="py-3 pr-3 font-mono text-xs">{formatTypes(finding.baselineTypes)}</td>
              <td className="py-3 pr-3 font-mono text-xs">{formatTypes(finding.candidateTypes)}</td>
              <td className="py-3 text-xs">
                <ul className="space-y-1">
                  {finding.baselineSamples.map((id) => (
                    <li key={`b-${id}`}>
                      <a href={`#sample-${id}`} className="underline">
                        {fill(copy.linkToSample, { id })}
                      </a>
                    </li>
                  ))}
                  {finding.candidateSamples.map((id) => (
                    <li key={`c-${id}`}>
                      <a href={`#sample-${id}`} className="underline">
                        {fill(copy.linkToSample, { id })}
                      </a>
                    </li>
                  ))}
                  {!finding.baselineSamples.length && !finding.candidateSamples.length ? (
                    <li>{formatSampleList([])}</li>
                  ) : null}
                </ul>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
