import { parsePayoutDuplicatesInput } from "@/features/payout-duplicates/schema";
import { runPayoutDuplicates } from "@/features/payout-duplicates/lib/payoutDuplicates";
import { annotatedSampleJson } from "@/features/payout-duplicates/fixtures/annotated-sample.fixture";
import type { ReviewResult } from "@/features/payout-duplicates/types";

export {
  annotatedSample,
  annotatedSampleJson,
  expectedSample,
  sampleAlice,
  sampleBob,
  sampleIssuer,
  sampleMuxedOne,
  sampleMuxedTwo
} from "@/features/payout-duplicates/fixtures/annotated-sample.fixture";

export {
  emptyBatchesJson,
  identicalRepeatEarlier,
  identicalRepeatJson,
  incompleteNextJson,
  malformedJson,
  reversedAmountJson,
  secretDocumentJson,
  secretSeed
} from "@/features/payout-duplicates/fixtures/adverse.fixture";

export const payoutDuplicatesFixture: ReviewResult = (() => {
  const parsed = parsePayoutDuplicatesInput(annotatedSampleJson);
  if (!parsed.ok) throw new Error("the annotated sample must parse");
  const result = runPayoutDuplicates(parsed.value);
  if (!result.ok) throw new Error("the annotated sample must review");
  return result.value;
})();
