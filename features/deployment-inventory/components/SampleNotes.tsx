import { copy } from "@/features/deployment-inventory/copy";

/** Annotated sample blurb shown above the form. */
export function SampleNotes() {
  return (
    <div className="mb-4 space-y-2">
      <h2 className="text-sm font-bold text-[#172033]">{copy.sampleTitle}</h2>
      <p className="text-sm leading-6 text-[#4e5c73]">{copy.sampleDescription}</p>
      <p className="text-sm leading-6 text-[#4e5c73]">
        <span className="font-bold text-[#172033]">{copy.sampleExpectedTitle}. </span>
        {copy.sampleExpected}
      </p>
    </div>
  );
}
