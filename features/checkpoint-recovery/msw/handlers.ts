import type { RequestHandler } from "msw";
/** Fully offline: no network handlers are needed. */
export const handlers: RequestHandler[] = [];
