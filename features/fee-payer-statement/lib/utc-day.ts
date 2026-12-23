const ISO_PREFIX = /^\d{4}-\d{2}-\d{2}T/;

/**
 * Returns the UTC calendar day for an ISO timestamp.
 *
 * Local-time grouping would split a sponsor's day at the wrong midnight, so
 * every timestamp is converted with `Date` UTC getters after a strict parse.
 */
export function toUtcDay(value: string): string | null {
  const trimmed = value.trim();
  if (!ISO_PREFIX.test(trimmed)) return null;

  const ms = Date.parse(trimmed);
  if (Number.isNaN(ms)) return null;

  return new Date(ms).toISOString().slice(0, 10);
}

export function isMalformedTimestamp(value: unknown): boolean {
  if (value === undefined || value === null || value === "") return false;
  if (typeof value !== "string") return true;
  return toUtcDay(value) === null;
}
