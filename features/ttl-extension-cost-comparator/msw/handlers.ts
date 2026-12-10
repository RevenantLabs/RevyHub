import type { RequestHandler } from "msw";

/** Offline comparator: no network calls allowed. */
export const handlers: RequestHandler[] = [];
