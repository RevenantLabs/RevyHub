import { describe, expect, it } from "vitest";
import { parseChainInput, MAX_INPUT_CHARS } from "@/features/sponsorship-chain/schema";
import { sponsor, sponsored } from "@/features/sponsorship-chain/fixtures/sponsorshipChain.fixture";
import { sampleJson } from "@/features/sponsorship-chain/sample";
describe("input schema", () => {
  it("rejects empty, malformed, and oversized input", () => {
    expect(parseChainInput("")).toMatchObject({ ok: false, code: "empty_input" });
    expect(parseChainInput("{")).toMatchObject({ ok: false, code: "invalid_json" });
    expect(parseChainInput("x".repeat(MAX_INPUT_CHARS + 1))).toMatchObject({ ok: false, code: "input_too_large" });
  });
  it("rejects seed-shaped content before parsing", () => {
    const seed = "S" + "A".repeat(55);
    expect(parseChainInput(seed)).toMatchObject({ ok: false, code: "secret_key" });
    expect(parseChainInput(JSON.stringify({ transactionSource: sponsor, operations: [{ type: "payment", source: seed }] }))).toMatchObject({ ok: false, code: "secret_key" });
    expect(parseChainInput(JSON.stringify({ transactionSource: "SINVALID", operations: [] }))).toMatchObject({ ok: false, code: "secret_key" });
    expect(parseChainInput(JSON.stringify({ transactionSource: sponsor, operations: [{ type: "payment", destination: "SINVALID" }] }))).toMatchObject({ ok: false, code: "secret_key" });
  });
  it("accepts snake case sponsorship and exact public addresses", () => {
    const parsed = parseChainInput(JSON.stringify({ source_account: sponsor, operations: [{ type: "begin_sponsoring_future_reserves", sponsored_id: sponsored, source_account: sponsor }] }));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.value.operations[0].sponsoredId).toBe(sponsored);
      expect(parsed.value.operations[0].source).toBe(sponsor);
    }
  });
  it("rejects JSON numbers before they can round large integers", () => {
    expect(parseChainInput(JSON.stringify({ transactionSource: sponsor, operations: [{ type: "payment", amount: 9007199254740992 }] })))
      .toMatchObject({ ok: false, code: "invalid_number", detail: { field: "amount", row: 1 } });
  });
  it("keeps the browser sample aligned with fixed-seed public addresses", () => {
    const parsed = parseChainInput(sampleJson);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.value.transactionSource).toBe(sponsor);
      expect(parsed.value.operations[0].sponsoredId).toBe(sponsored);
    }
  });
  it("retains exact numeric strings and asset issuers in decoded fields", () => {
    const parsed = parseChainInput(JSON.stringify({ transactionSource: sponsor, network: "testnet", operations: [
      { type: "payment", amount: "9007199254740993", asset: { code: "USD", issuer: sponsored } }
    ] }));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.value.network).toBe("testnet");
      expect(parsed.value.operations[0].raw.amount).toBe("9007199254740993");
      expect(parsed.value.operations[0].raw.asset).toEqual({ code: "USD", issuer: sponsored });
    }
  });
  it("preserves a supplied network passphrase", () => {
    const parsed = parseChainInput(JSON.stringify({ transactionSource: sponsor, networkPassphrase: "Test SDF Network ; September 2015", operations: [] }));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.value.network).toBe("Test SDF Network ; September 2015");
  });
});
