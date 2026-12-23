import { Card, CardDescription, CardHeader, CardTitle } from "@/core/ui/Card";
import { copy } from "@/features/transaction-dependencies/copy";

export function SamplePanel() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.sampleTitle}</CardTitle>
        <CardDescription>{copy.sampleDescription}</CardDescription>
      </CardHeader>
      <p className="text-sm font-bold text-[#172033]">{copy.sampleExpectedTitle}</p>
      <p className="mt-1 text-sm leading-6 text-[#4e5c73]">{copy.sampleExpectedBody}</p>
    </Card>
  );
}
