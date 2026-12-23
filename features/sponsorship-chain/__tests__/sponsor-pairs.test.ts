import { describe, expect, it } from "vitest";
import { parseChainInput } from "@/features/sponsorship-chain/schema";
import { baseAccount, resolvePairs } from "@/features/sponsorship-chain/lib/sponsor-pairs";
import { sampleObject, sponsor, sponsored, third } from "@/features/sponsorship-chain/fixtures/sponsorshipChain.fixture";
import { Account, MuxedAccount } from "@stellar/stellar-sdk";
describe("sponsor pairing", () => {
  it("resolves inherited sponsor and explicit sponsored source by operation index", () => {
    const parsed = parseChainInput(JSON.stringify(sampleObject));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.value.operations[0].effectiveSource).toBe(sponsor);
    expect(parsed.value.operations[0].inherited).toBe(true);
    expect(parsed.value.operations[2].effectiveSource).toBe(sponsored);
    const pairs = resolvePairs(parsed.value);
    expect(pairs.events[2].active).toEqual({ sponsor, sponsored, beginIndex: 0 });
    expect(pairs.remaining).toEqual([]);
  });
  it("rejects bad identity and enforces operation boundary", () => {
    const bad = parseChainInput(JSON.stringify({ transactionSource: sponsor, operations: [{ type: "beginSponsoringFutureReserves", sponsoredId: "bad" }] }));
    expect(bad).toMatchObject({ ok: false, code: "invalid_account", detail: { field: "sponsoredId", row: 1 } });
    const many = parseChainInput(JSON.stringify({ transactionSource: sponsor, operations: Array(101).fill({ type: "payment" }) }));
    expect(many).toMatchObject({ ok: false, code: "too_many_operations" });
  });
  it("flags a recursive relationship", () => {
    const parsed = parseChainInput(JSON.stringify({ transactionSource: sponsor, operations: [
      { type: "beginSponsoringFutureReserves", sponsoredId: sponsored },
      { type: "beginSponsoringFutureReserves", source: sponsored, sponsoredId: third }
    ] }));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(resolvePairs(parsed.value).events[1].conflict).toBe("recursive");
    expect(baseAccount(sponsor)).toBe(sponsor);
  });
  it("matches different muxed IDs through their shared account", () => {
    const first = new MuxedAccount(new Account(sponsored, "0"), "1").accountId();
    const second = new MuxedAccount(new Account(sponsored, "0"), "2").accountId();
    const parsed = parseChainInput(JSON.stringify({ transactionSource: sponsor, operations: [
      { type: "beginSponsoringFutureReserves", sponsoredId: first },
      { type: "endSponsoringFutureReserves", source: second }
    ] }));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(resolvePairs(parsed.value).events[1].active?.sponsored).toBe(sponsored);
  });
});
