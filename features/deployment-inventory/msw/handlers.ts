/**
 * This tool is fully offline: records are parsed in the browser and nothing is
 * transmitted. It registers no handlers on purpose, so any request a test
 * observed would be a regression, not a mocked success.
 */
import type { RequestHandler } from "msw";

export const handlers: RequestHandler[] = [];
