import { describe, expect, it } from "vitest";
import { parseLedgerContinuityInput as parse } from "@/features/ledger-continuity/schema";
import { MAX_INPUT_BYTES } from "@/features/ledger-continuity/types";
const hash = "a".repeat(64);
describe("input validation", () => {
  it("accepts a Horizon wrapper and alternate previous_hash", () => {
    expect(parse(JSON.stringify({ network: "testnet", _embedded: { records: [{ sequence: "1", hash, previous_hash: hash }] } }))).toMatchObject({ ok: true, value: [{ network: "testnet", sequence: "1" }] });
  });
  it("reports row and field without echoing malformed input", () => {
    expect(parse(JSON.stringify([{ network: "testnet", sequence: "1", hash, prev_hash: "bad" }]))).toEqual({ ok: false, code: "invalid_hash", detail: { row: 1, field: "prev_hash" } });
  });
  it("rejects imprecise numeric sequences, oversized input and seed-like values", () => {
    expect(parse(JSON.stringify([{ network: "testnet", sequence: 9007199254740993, hash, prev_hash: hash }]))).toMatchObject({ ok: false, code: "invalid_sequence" });
    expect(parse(" ".repeat(MAX_INPUT_BYTES + 1))).toMatchObject({ ok: false, code: "too_large" });
    const withSeed = JSON.stringify([{ network: "S" + "A".repeat(55), sequence: "1", hash, prev_hash: hash }]);
    expect(parse(withSeed)).toMatchObject({ ok: false, code: "seed_rejected" });
    expect(parse(withSeed.replace("\"S", "\"\\u0053"))).toMatchObject({ ok: false, code: "seed_rejected" });
  });
});
