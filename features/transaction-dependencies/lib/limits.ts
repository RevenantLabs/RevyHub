/**
 * Processing bounds, applied before JSON.parse so a mis-pasted archive never
 * reaches the document walker.
 */

/** Upper bound on pasted text, in characters. */
export const MAX_INPUT_LENGTH = 500_000;

/** Upper bound on a chosen file, in bytes. Checked against `File.size` first. */
export const MAX_FILE_BYTES = 1_000_000;

/** Upper bound on drafts in one document. */
export const MAX_DRAFTS = 100;

/** Upper bound on operations inside one draft. */
export const MAX_OPERATIONS_PER_DRAFT = 100;

/** Upper bound on operations across the whole document. */
export const MAX_TOTAL_OPERATIONS = 1_000;
