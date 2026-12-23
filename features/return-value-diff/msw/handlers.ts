/**
 * This tool is fully offline: both captures are parsed in the browser and
 * nothing is transmitted. It registers no handlers on purpose.
 */
import type { RequestHandler } from "msw";

export const handlers: RequestHandler[] = [];
