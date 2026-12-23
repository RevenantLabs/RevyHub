import { describe, expect, it } from "vitest";
import { parseInput } from "../schema";
import { normalizeRanges } from "../lib/checkpoint-ranges";
import { sampleInput } from "../fixtures/checkpointRecovery.fixture";
function input(streams: unknown, patch = {}) { const parsed = parseInput(JSON.stringify({ ...JSON.parse(sampleInput), streams, ...patch })); if (!parsed.ok) throw Error(parsed.code); return parsed.value; }
describe("checkpoint normalization", () => {
  it("uses inclusive plus one and exclusive as-is, retaining source rows", () => { const rows = normalizeRanges(input([{ id: "a", checkpoint: "100", semantics: "inclusive" }, { id: "b", checkpoint: "100", semantics: "exclusive" }])); expect(rows.map(r => [r.row, r.next])).toEqual([[1, "101"], [2, "100"]]); });
  it("recognizes a checkpoint at the target tip", () => { expect(normalizeRanges(input([{ id: "tip", checkpoint: "110", semantics: "inclusive" }]))[0].status).toBe("tip"); });
  it("identifies the exact unrecoverable range behind retention", () => { const row = normalizeRanges(input([{ id: "old", checkpoint: "90", semantics: "inclusive" }]))[0]; expect(row.status).toBe("missing_history"); expect(row.missing).toEqual({ start: "91", end: "94", count: "4" }); });
  it("marks a target newer than retention as incomplete evidence", () => { expect(normalizeRanges(input([{ id: "a", checkpoint: "100", semantics: "inclusive" }], { target: "120" }))[0].status).toBe("incomplete_evidence"); });
  it("rejects exclusive zero because ledger zero cannot be replayed", () => { expect(parseInput(JSON.stringify({ ...JSON.parse(sampleInput), streams: [{ id: "a", checkpoint: "0", semantics: "exclusive" }] }))).toMatchObject({ code: "invalid_row", detail: { at: "streams[0].checkpoint" } }); });
});
