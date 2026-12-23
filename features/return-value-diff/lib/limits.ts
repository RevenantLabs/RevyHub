/**
 * Processing bounds, applied to the raw paste before `JSON.parse` and again
 * while walking decoded values.
 *
 * Units: character counts are UTF-16 code units of the pasted text; collection
 * sizes count entries; depth counts nested vec/map levels from the retval root.
 */
export const MAX_FIELD_CHARS = 80_000;
export const MAX_DEPTH = 16;
export const MAX_COLLECTION_ITEMS = 256;
export const MAX_STRING_CHARS = 4_096;
export const MAX_BYTES = 4_096;
export const MAX_ERROR_CHARS = 2_000;
export const MAX_SYMBOL_CHARS = 32;
