import { GitCompare } from "lucide-react";
import { EmptyState } from "@/core/ui/EmptyState";
import { copy } from "@/features/response-shapes/copy";

export function ResponseShapesEmptyState() {
  return (
    <div className="space-y-4">
      <EmptyState icon={GitCompare} title={copy.emptyTitle} description={copy.emptyDescription} />
      <section aria-labelledby="expected-output-title" className="rounded-lg border border-[#c7d6e8] bg-white/60 p-4">
        <h2 id="expected-output-title" className="text-sm font-bold text-[#172033]">
          {copy.expectedTitle}
        </h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[#4e5c73]">
          {copy.expectedItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
