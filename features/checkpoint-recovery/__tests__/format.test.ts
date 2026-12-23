import { expect, it } from "vitest";
import { formatBatch } from "../lib/format";
it("formats an inclusive batch without coercing ledger values", () => { expect(formatBatch("4294967294", "4294967295")).toBe("4294967294–4294967295"); });
