import {
  classicAccount,
  classicSuccessHash,
  failedHash,
  nextDayHash,
  outerHash,
  sponsorAccount
} from "@/features/fee-payer-statement/fixtures/feePayerStatement.fixture";

/**
 * Exact totals a reader should see after loading the annotated sample.
 *
 * Duplicate and inner rows are excluded, so the fee-bump charge appears once
 * and the classic 200-stroop payment is not doubled.
 */
export const sampleExpected = {
  chargedCount: 4,
  successfulStroops: "700",
  failedStroops: "150",
  exclusionCount: 2,
  days: [
    {
      utcDay: "2026-04-01",
      payer: sponsorAccount,
      successfulStroops: "400",
      failedStroops: "0",
      hashes: [outerHash]
    },
    {
      utcDay: "2026-04-01",
      payer: classicAccount,
      successfulStroops: "200",
      failedStroops: "150",
      hashes: [classicSuccessHash, failedHash]
    },
    {
      utcDay: "2026-04-02",
      payer: classicAccount,
      successfulStroops: "100",
      failedStroops: "0",
      hashes: [nextDayHash]
    }
  ]
} as const;
