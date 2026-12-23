import { Card, CardDescription, CardHeader, CardTitle } from "@/core/ui/Card";
import { copy } from "@/features/fee-payer-statement/copy";

const notes = [
  copy.sampleNoteClassic,
  copy.sampleNoteBump,
  copy.sampleNoteFailed,
  copy.sampleNoteNextDay,
  copy.sampleNoteDuplicate,
  copy.sampleNoteInner
];

export function SampleGuide() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.sampleTitle}</CardTitle>
        <CardDescription>{copy.sampleDescription}</CardDescription>
      </CardHeader>
      <ol className="list-decimal space-y-2 pl-5 text-sm leading-6 text-[#172033]">
        {notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ol>
      <h3 className="mt-4 text-sm font-bold text-[#172033]">{copy.sampleExpectedTitle}</h3>
      <p className="mt-1 text-sm leading-6 text-[#4e5c73]">{copy.sampleExpectedBody}</p>
    </Card>
  );
}
