import { describe, expect, it } from "vitest";
import { parseInput } from "../schema";
import { sampleInput } from "../fixtures/checkpointRecovery.fixture";
const changed = (patch: Record<string, unknown>) => JSON.stringify({ ...JSON.parse(sampleInput), ...patch });
describe("checkpoint JSON validation", () => {
  it("accepts decimal strings and preserves the network label", () => { const result = parseInput(sampleInput); expect(result.ok && result.value.network).toBe("testnet"); });
  it("reports a field path for unsafe numeric JSON", () => { expect(parseInput(changed({ target: 9007199254740993 }))).toMatchObject({ ok: false, code: "invalid_field", detail: { at: "target" } }); });
  it("reports a row and field", () => { expect(parseInput(changed({ streams: [{ id: "a", checkpoint: "oops", semantics: "inclusive" }] }))).toMatchObject({ ok: false, detail: { at: "streams[0].checkpoint" } }); });
  it("rejects duplicate stream IDs", () => { expect(parseInput(changed({ streams: [{ id: "a", checkpoint: "1", semantics: "inclusive" }, { id: "a", checkpoint: "2", semantics: "exclusive" }] }))).toMatchObject({ ok: false, code: "duplicate_stream", detail: { at: "streams[1].id" } }); });
  it("rejects sensitive text without echoing it", () => { const seed = "S" + "A".repeat(55); const result = parseInput(changed({ network: seed })); expect(result).toMatchObject({ ok: false, code: "sensitive_input" }); expect(JSON.stringify(result)).not.toContain(seed); });
  it("rejects JSON escaped sensitive text", () => { const escaped = '"\\u0053' + "A".repeat(55) + '"'; expect(parseInput(changed({ network: "testnet" }).replace('"testnet"', escaped))).toMatchObject({ code: "sensitive_input" }); });
  it("bounds input before parsing", () => { expect(parseInput("x".repeat(64001))).toMatchObject({ ok: false, code: "input_too_large" }); });
  it("distinguishes invalid JSON from empty input", () => { expect(parseInput("{")).toMatchObject({ code: "invalid_json" }); expect(parseInput(" ")).toMatchObject({ code: "empty_input" }); });
  it("allows empty streams as an empty result input", () => { expect(parseInput(changed({ streams: [] })).ok).toBe(true); });
});
