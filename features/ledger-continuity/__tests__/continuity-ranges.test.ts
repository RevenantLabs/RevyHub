import { describe, expect, it } from "vitest";
import { parseLedgerContinuityInput } from "@/features/ledger-continuity/schema";
import { buildContinuityReport } from "@/features/ledger-continuity/lib/ledgerContinuity";
import { sampleText } from "@/features/ledger-continuity/fixtures/ledgerContinuity.fixture";
import { expectedSample } from "@/features/ledger-continuity/fixtures/expected.fixture";
const a = "a".repeat(64), b = "b".repeat(64), c = "c".repeat(64);
function report(raw: string) { const parsed = parseLedgerContinuityInput(raw); if (!parsed.ok) throw Error("invalid fixture"); return buildContinuityReport(parsed.value); }
describe("continuity ranges", () => {
  it("reports exact gaps, fork and duplicate in the shuffled sample", () => {
    const result = report(sampleText);
    expect(result.duplicateCount).toBe(expectedSample.duplicateCount);
    expect(result.conflictCount).toBe(expectedSample.conflictCount);
    expect(result.evidence).toBe(expectedSample.evidence);
    expect(result.networks[0].gaps.map((x) => [x.missingFrom, x.missingTo, x.count])).toEqual([["101", "101", "1"], ["103", "103", "1"]]);
    expect(result.networks[0].gaps[0].rows).toEqual([2, 1, 3, 4]);
    expect(result.networks[0].ranges.map((x) => x.from)).toEqual(expectedSample.ranges);
    expect(result.networks[0].ranges[1].rows).toEqual([1, 3, 4]);
  });
  it("extends matching links and splits a mismatched previous hash", () => {
    const result = report(JSON.stringify([{ network: "testnet", sequence: "3", hash: c, prev_hash: a }, { network: "testnet", sequence: "1", hash: a, prev_hash: a }, { network: "testnet", sequence: "2", hash: b, prev_hash: a }]));
    expect(result.networks[0].ranges.map((x) => [x.from, x.to])).toEqual([["1", "2"], ["3", "3"]]);
    expect(result.networks[0].links[0]).toMatchObject({ from: "2", to: "3", expected: b, actual: a, rows: [3, 1] });
  });
  it("reports every missing sequence in a multi-ledger interval without extrapolating outside the export", () => {
    const result = report(JSON.stringify([
      { network: "testnet", sequence: "4", hash: b, prev_hash: a },
      { network: "testnet", sequence: "1", hash: a, prev_hash: a }
    ]));
    expect(result.networks[0].gaps).toMatchObject([{ after: "1", before: "4", missingFrom: "2", missingTo: "3", count: "2", rows: [2, 1] }]);
    expect(result.networks[0].ranges.map((range) => [range.from, range.to])).toEqual([["1", "1"], ["4", "4"]]);
  });
  it("does not claim completeness for one header or an empty export", () => {
    expect(report("[]").evidence).toBe("empty");
    expect(report(JSON.stringify([{ network: "testnet", sequence: "1", hash: a, prev_hash: a }])).evidence).toBe("incomplete");
  });
});
