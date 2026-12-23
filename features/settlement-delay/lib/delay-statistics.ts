import type {
  DelaySeries,
  DelayStatistics,
  JoinedPayment,
  PercentileSet
} from "@/features/settlement-delay/types";

/** Percentiles this report always publishes, using the nearest-rank method. */
export const REPORT_PERCENTILES = [50, 90, 95, 99] as const;

function compareDelay(left: string, right: string): number {
  const delta = BigInt(left) - BigInt(right);
  if (delta < 0n) return -1;
  if (delta > 0n) return 1;
  return 0;
}

/**
 * Nearest-rank percentile of a non-empty sorted sample.
 *
 * Rank is `ceil(p / 100 * n)`, 1-based. For a single observation every
 * published percentile is that observation. Integer arithmetic avoids the
 * floating-point drift of `p / 100`.
 */
export function nearestRankPercentile(sorted: readonly string[], percentile: number): string {
  if (!sorted.length) {
    throw new Error("nearestRankPercentile requires a non-empty sample");
  }

  const n = sorted.length;
  const rank = Math.floor((percentile * n + 99) / 100);
  const index = Math.min(Math.max(rank, 1), n) - 1;
  return sorted[index];
}

function seriesFrom(values: string[]): DelaySeries {
  const sorted = [...values].sort(compareDelay);

  if (!sorted.length) {
    return { sampleSize: 0, percentiles: null, valuesMs: [] };
  }

  const percentiles: PercentileSet = {
    p50: nearestRankPercentile(sorted, 50),
    p90: nearestRankPercentile(sorted, 90),
    p95: nearestRankPercentile(sorted, 95),
    p99: nearestRankPercentile(sorted, 99)
  };

  return { sampleSize: sorted.length, percentiles, valuesMs: sorted };
}

/**
 * Builds first-attempt and last-attempt delay series for confirmed payments.
 *
 * A negative duration — confirmation earlier than the attempt, typically clock
 * skew — stays visible on the payment and is left out of both the sample size
 * and the percentiles. Missing confirmations never enter the sample.
 */
export function computeDelayStatistics(payments: readonly JoinedPayment[]): DelayStatistics {
  const firstValues: string[] = [];
  const lastValues: string[] = [];
  let confirmedCount = 0;
  let invalidDurationCount = 0;

  for (const payment of payments) {
    if (payment.status !== "confirmed") continue;
    confirmedCount += 1;

    let invalid = false;

    if (payment.firstDelayValid && payment.firstAttemptDelayMs !== null) {
      firstValues.push(payment.firstAttemptDelayMs);
    } else {
      invalid = true;
    }

    if (payment.lastDelayValid && payment.lastAttemptDelayMs !== null) {
      lastValues.push(payment.lastAttemptDelayMs);
    } else {
      invalid = true;
    }

    if (invalid) invalidDurationCount += 1;
  }

  return {
    firstAttempt: seriesFrom(firstValues),
    lastAttempt: seriesFrom(lastValues),
    confirmedCount,
    invalidDurationCount
  };
}
