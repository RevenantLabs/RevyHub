/** Upper bound on pasted or loaded text, in characters. */
export const MAX_INPUT_LENGTH = 500_000;

/** Upper bound on a chosen file, in bytes, checked against `File.size` first. */
export const MAX_FILE_BYTES = 1_000_000;

/** Maximum payment rows processed in one review. */
export const MAX_PAYMENTS = 500;

/** Maximum account snapshots in one review. */
export const MAX_SNAPSHOTS = 500;

/** Maximum trustline rows accepted on one snapshot. */
export const MAX_TRUSTLINES_PER_SNAPSHOT = 50;
