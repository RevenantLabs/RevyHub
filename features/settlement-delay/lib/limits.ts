/**
 * Input bounds applied before any parse.
 *
 * The whole document is held in the browser, so these caps keep a mis-dropped
 * archive or a year of logs from locking the main thread inside JSON.parse.
 */

/** Upper bound on pasted or loaded text, in characters. */
export const MAX_INPUT_LENGTH = 1_000_000;

/**
 * Upper bound on a chosen file, in bytes.
 *
 * Checked against `File.size` before a single byte is read.
 */
export const MAX_FILE_BYTES = 2_000_000;

/** Upper bound on submission records. */
export const MAX_SUBMISSIONS = 5_000;

/** Upper bound on confirmation records. */
export const MAX_CONFIRMATIONS = 5_000;
