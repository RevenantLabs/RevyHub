import { copy } from "@/features/conversion-graph/copy";
import { formatAssetKey } from "@/features/conversion-graph/lib/format";
import type { GraphComponent } from "@/features/conversion-graph/types";

export function ComponentList({
  components,
  disconnected
}: {
  components: GraphComponent[];
  disconnected: boolean;
}) {
  return (
    <section aria-labelledby="conversion-components-heading" className="space-y-2">
      <h3 id="conversion-components-heading" className="text-base font-bold text-[#172033]">
        {copy.componentsTitle}
      </h3>
      {disconnected ? (
        <p className="text-sm text-[#4e5c73]">{copy.emptyReasons.disconnected}</p>
      ) : null}
      <ul className="space-y-2">
        {components.map((component, index) => (
          <li key={component.id} className="rounded-md border border-[#c7d6e8] p-3">
            <p className="text-sm font-bold text-[#172033]">
              {copy.componentsTitle} {index + 1}
            </p>
            <p className="break-words font-mono text-xs text-[#4e5c73]">
              {component.assetKeys.map(formatAssetKey).join(", ")}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
