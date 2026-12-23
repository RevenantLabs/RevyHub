import { err, ok, type Result } from "@/core/result/result";

/**
 * ISO-8601 timestamps must carry an explicit zone.
 *
 * A zoneless stamp would be interpreted in the browser's local time, which
 * silently shifts every delay by the operator's offset.
 */
const ISO_WITH_ZONE =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})$/;

/** Unix milliseconds as a decimal integer string, including values past 2^53. */
const INTEGER_MS = /^(?:0|[1-9]\d*)$/;

/**
 * Parses a timestamp into exact Unix milliseconds as a decimal string.
 *
 * Integer strings never pass through `Number`, so a stamp beyond
 * `MAX_SAFE_INTEGER` stays exact. ISO-8601 values are converted at millisecond
 * precision, which is the documented unit of every delay this tool reports.
 */
export function parseTimestampMs(value: unknown): Result<string, "invalid_timestamp"> {
  if (typeof value !== "string") return err("invalid_timestamp");

  const text = value.trim();
  if (!text) return err("invalid_timestamp");

  if (INTEGER_MS.test(text)) {
    return ok(text);
  }

  if (!ISO_WITH_ZONE.test(text)) return err("invalid_timestamp");

  const ms = Date.parse(text);
  if (Number.isNaN(ms)) return err("invalid_timestamp");

  return ok(String(ms));
}

/** Subtracts two millisecond strings without converting through `Number`. */
export function delayMs(laterMs: string, earlierMs: string): string {
  return (BigInt(laterMs) - BigInt(earlierMs)).toString();
}
