import type { Issue } from "../types";
export function unexpectedFailure(): Issue { return { code: "unexpected_failure", at: "input" }; }
