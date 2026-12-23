import { describe, expect, it } from "vitest";
import { parseInput } from "../schema";
import { analyze } from "../lib/checkpointRecovery";
import { sampleInput } from "../fixtures/checkpointRecovery.fixture";
function report(patch: Record<string, unknown> = {}) { const parsed = parseInput(JSON.stringify({ ...JSON.parse(sampleInput), ...patch })); if (!parsed.ok) throw Error(parsed.code); const result = analyze(parsed.value); if (!result.ok) throw Error(result.code); return result.value; }
describe("replay batches", () => {
  it("matches the annotated sample exactly, including a tip stream", () => { const result = report(); expect(result.status).toBe("ready"); expect(result.streams.map(s => s.batches)).toEqual([[{ start: "101", end: "105", count: "5" }, { start: "106", end: "110", count: "5" }], [{ start: "106", end: "110", count: "5" }], []]); });
  it("does not create an extra batch on an exact boundary", () => { expect(report({ streams: [{ id: "a", checkpoint: "100", semantics: "inclusive" }] }).streams[0].totalBatches).toBe("2"); });
  it("shows the total when capped and never overlaps adjacent batches", () => { const row = report({ maxBatch: "2", maxBatches: "2", streams: [{ id: "a", checkpoint: "100", semantics: "inclusive" }] }).streams[0]; expect(row.batches).toEqual([{ start: "101", end: "102", count: "2" }, { start: "103", end: "104", count: "2" }]); expect(row.totalBatches).toBe("5"); expect(row.truncated).toBe(true); });
  it("does not silently skip unavailable history", () => { const result = report({ streams: [{ id: "old", checkpoint: "90", semantics: "inclusive" }] }); expect(result.status).toBe("incomplete_evidence"); expect(result.streams[0].batches).toEqual([]); });
  it("does not propose an unverified tail beyond latest retained", () => { const result = report({ target: "120" }); expect(result.status).toBe("incomplete_evidence"); expect(result.streams[0].batches).toEqual([]); });
  it("distinguishes a genuinely empty result", () => { expect(report({ streams: [] }).status).toBe("empty"); });
});
