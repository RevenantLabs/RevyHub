import type { RequestHandler } from "msw";

/** Offline tool: no network requests are made. */
export const handlers: RequestHandler[] = [];
