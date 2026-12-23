/** Character cap applied before JSON.parse so a huge paste never reaches the parser. */
export const MAX_INPUT_CHARS = 200_000;

/** Dated exports accepted in one document. */
export const MAX_EXPORTS = 24;

/** Character cap for one export's TOML body. */
export const MAX_EXPORT_CHARS = 50_000;

/** `[[CURRENCIES]]` declarations accepted in one export. */
export const MAX_DECLARATIONS = 64;
