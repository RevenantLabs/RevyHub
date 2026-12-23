import {
  documentJson,
  hashMissing,
  hashOrdinary,
  hashOrdinaryB,
  hashRetry,
  hashSkew,
  reportOrThrow
} from "@/features/settlement-delay/fixtures/settlementDelay.fixture";

/**
 * Small annotated sample used by the form and the README.
 *
 * Rows:
 * - retry: two submissions, one confirmation
 * - missing confirmation
 * - clock skew producing a negative duration
 * - two ordinary confirmed payments
 */
export const annotatedSampleDocument = {
  submissions: [
    { network: "testnet", hash: hashRetry, submittedAt: "1000" },
    { network: "testnet", hash: hashRetry, submittedAt: "2500" },
    { network: "testnet", hash: hashMissing, submittedAt: "2000" },
    { network: "public", hash: hashSkew, submittedAt: "8000" },
    { network: "testnet", hash: hashOrdinary, submittedAt: "10000" },
    { network: "testnet", hash: hashOrdinaryB, submittedAt: "12000" }
  ],
  confirmations: [
    { network: "testnet", hash: hashRetry, confirmedAt: "4000", ledger: "12345" },
    { network: "public", hash: hashSkew, confirmedAt: "7000", ledger: "99" },
    { network: "testnet", hash: hashOrdinary, confirmedAt: "11000", ledger: "12350" },
    { network: "testnet", hash: hashOrdinaryB, confirmedAt: "17000", ledger: "12351" }
  ]
};

export const annotatedSampleJson = documentJson(annotatedSampleDocument);

export const annotatedSampleReport = reportOrThrow(annotatedSampleJson);

/** Hand-written expected percentiles so a silent stats change fails the test. */
export const annotatedSampleExpected = {
  outcome: "incomplete" as const,
  incompleteCount: 1,
  invalidDurationCount: 1,
  firstAttempt: {
    sampleSize: 3,
    p50: "3000",
    p90: "5000",
    p95: "5000",
    p99: "5000"
  },
  lastAttempt: {
    sampleSize: 3,
    p50: "1500",
    p90: "5000",
    p95: "5000",
    p99: "5000"
  }
};
