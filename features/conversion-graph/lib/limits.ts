/** Character cap applied before JSON parsing so a huge paste cannot stall the UI. */
export const MAX_SNAPSHOT_CHARS = 200_000;

/** Byte cap checked against `File.size` before a local file is read. */
export const MAX_FILE_BYTES = 400_000;

export const MAX_VENUES = 200;
export const MIN_HOP_LIMIT = 1;
export const MAX_HOP_LIMIT = 6;
export const MAX_ROUTES = 50;
export const MAX_ASSET_LABEL_CHARS = 80;
export const DEFAULT_HOP_LIMIT = "3";
