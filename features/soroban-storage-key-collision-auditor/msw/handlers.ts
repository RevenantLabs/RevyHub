import type { RequestHandler } from "msw";

/** Offline tool: no network handlers needed. */
export const handlers: RequestHandler[] = [];
