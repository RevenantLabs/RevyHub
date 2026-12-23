import { Card, CardHeader, CardTitle } from "@/core/ui/Card";
import { copy, exclusionLabels } from "@/features/response-shapes/copy";
import { formatPresence, formatSampleList, formatTypes } from "@/features/response-shapes/lib/format";
import type { EndpointShape, SamplingReport } from "@/features/response-shapes/types";

function EndpointTable({ shape }: { shape: EndpointShape }) {
  return (
    <section className="space-y-2" aria-labelledby={`endpoint-${shape.side}-${shape.endpoint}`}>
      <h3 id={`endpoint-${shape.side}-${shape.endpoint}`} className="text-sm font-bold text-[#172033]">
        {shape.side}: {shape.endpoint}
      </h3>
      <p className="text-xs text-[#68758a]">
        {copy.columnSamples}: {formatSampleList(shape.sampleIds)}
      </p>
      <ul className="space-y-1">
        {shape.sampleIds.map((id) => (
          <li key={id} id={`sample-${id}`} tabIndex={-1} className="font-mono text-xs">
            {id}
          </li>
        ))}
      </ul>
      <div className="overflow-x-auto" tabIndex={0}>
        <table className="min-w-full text-left text-sm">
          <caption className="sr-only">
            {shape.endpoint} {shape.side}
          </caption>
          <thead>
            <tr className="border-b border-[#e3ebf5] text-xs uppercase tracking-wide text-[#68758a]">
              <th scope="col" className="py-2 pr-3 font-bold">
                {copy.columnPath}
              </th>
              <th scope="col" className="py-2 pr-3 font-bold">
                {copy.columnTypes}
              </th>
              <th scope="col" className="py-2 font-bold">
                {copy.columnPresence}
              </th>
            </tr>
          </thead>
          <tbody>
            {shape.fields.map((field) => (
              <tr key={field.path} className="border-b border-[#e3ebf5]">
                <td className="py-2 pr-3 font-mono text-xs">{field.path}</td>
                <td className="py-2 pr-3 font-mono text-xs">{formatTypes(field.types)}</td>
                <td className="py-2 font-mono text-xs">
                  {formatPresence(field.presentCount, shape.sampleCount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/** Inspects normalized inputs and any exclusions from the first sampling step. */
export function ShapeSamplingView({ sampling }: { sampling: SamplingReport }) {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>{copy.samplingTitle}</CardTitle>
        </CardHeader>
        <p className="mb-4 text-sm leading-6 text-[#4e5c73]">{copy.samplingDescription}</p>
        <div className="space-y-6">
          {sampling.baseline.map((shape) => (
            <EndpointTable key={`baseline-${shape.endpoint}`} shape={shape} />
          ))}
          {sampling.candidate.map((shape) => (
            <EndpointTable key={`candidate-${shape.endpoint}`} shape={shape} />
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{copy.exclusionsTitle}</CardTitle>
        </CardHeader>
        {sampling.exclusions.length === 0 ? (
          <p className="text-sm text-[#4e5c73]">{copy.exclusionsEmpty}</p>
        ) : (
          <div className="overflow-x-auto" tabIndex={0}>
            <table className="min-w-full text-left text-sm">
              <caption className="sr-only">{copy.exclusionsTitle}</caption>
              <thead>
                <tr className="border-b border-[#e3ebf5] text-xs uppercase tracking-wide text-[#68758a]">
                  <th scope="col" className="py-2 pr-3 font-bold">
                    {copy.columnSide}
                  </th>
                  <th scope="col" className="py-2 pr-3 font-bold">
                    {copy.columnSamples}
                  </th>
                  <th scope="col" className="py-2 pr-3 font-bold">
                    {copy.columnPath}
                  </th>
                  <th scope="col" className="py-2 font-bold">
                    {copy.columnReason}
                  </th>
                </tr>
              </thead>
              <tbody>
                {sampling.exclusions.map((exclusion, index) => (
                  <tr key={`${exclusion.sampleId}-${exclusion.path}-${index}`} className="border-b border-[#e3ebf5]">
                    <td className="py-2 pr-3">{exclusion.side}</td>
                    <td className="py-2 pr-3">
                      <a href={`#sample-${exclusion.sampleId}`} className="font-mono text-xs underline">
                        {exclusion.sampleId}
                      </a>
                      <span className="ml-2 text-xs text-[#68758a]">row {exclusion.row}</span>
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs">{exclusion.path}</td>
                    <td className="py-2 text-xs">{exclusionLabels[exclusion.reason]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
