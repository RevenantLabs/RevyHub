import { describe, expect, it } from "vitest";
import { parseChainInput } from "@/features/sponsorship-chain/schema";
import { checkChain } from "@/features/sponsorship-chain/lib/chain-checks";
import { sampleObject, sponsor, sponsored, third } from "@/features/sponsorship-chain/fixtures/sponsorshipChain.fixture";
import { adverseObject } from "@/features/sponsorship-chain/fixtures/adverse.fixture";
function check(operations: object[]) {
  const parsed = parseChainInput(JSON.stringify({ transactionSource: sponsor, operations }));
  if (!parsed.ok) throw new Error(parsed.code);
  return checkChain(parsed.value);
}
describe("chain checks", () => {
  it("matches sponsored creation and retains the intervening operation", () => {
    const result = check(sampleObject.operations);
    expect(result.status).toBe("complete");
    expect(result.findings).toEqual([{ code: "paired", beginIndex: 0, endIndex: 2, sponsor, sponsored }]);
    expect(result.unsupportedIndexes).toEqual([1]);
    expect(result.input.operations[1].effectiveSource).toBe(sponsor);
    expect(result.input.operations[1].raw.destination).toBe(sponsored);
  });
  it("reports unmatched end", () => {
    const result = check([{ type: "endSponsoringFutureReserves", source: third }]);
    expect(result.status).toBe("incomplete");
    expect(result.findings).toEqual([{ code: "unmatched_end", beginIndex: null, endIndex: 0, sponsor: null, sponsored: third }]);
  });
  it("reports missing final end", () => {
    const result = check([{ type: "beginSponsoringFutureReserves", sponsoredId: sponsored }]);
    expect(result.status).toBe("incomplete");
    expect(result.findings).toEqual([{ code: "missing_end", beginIndex: 0, endIndex: null, sponsor, sponsored }]);
  });
  it("distinguishes a valid empty result", () => {
    expect(check([{ type: "payment", source: sponsored }]).status).toBe("empty");
  });
  it("reports both findings from the adverse sample", () => {
    expect(check(adverseObject.operations).findings.map((finding) => finding.code)).toEqual(["unmatched_end", "missing_end"]);
  });
  it("highlights recursive conflict without replacing the active pair", () => {
    const result = check([
      { type: "beginSponsoringFutureReserves", sponsoredId: sponsored },
      { type: "beginSponsoringFutureReserves", source: sponsored, sponsoredId: third },
      { type: "endSponsoringFutureReserves", source: sponsored }
    ]);
    expect(result.findings.map((finding) => finding.code)).toEqual(["paired", "recursive_conflict"]);
    expect(result.status).toBe("incomplete");
  });
});
