import { describe, expect, it } from "vitest";
import { parseAliasInput } from "@/features/alias-conflicts/schema";
import { sampleFirst, sampleSecond } from "@/features/alias-conflicts/fixtures/aliasConflicts.fixture";
import { Keypair } from "@stellar/stellar-sdk";
import { Buffer } from "buffer";
describe("input schema", () => {
  it("requires both exports", () => expect(parseAliasInput({ first: sampleFirst, second: "" })).toMatchObject({ ok: false, code: "empty_input", detail: { source: 2 } }));
  it("accepts the sample", () => expect(parseAliasInput({ first: sampleFirst, second: sampleSecond }).ok).toBe(true));
  it("rejects private material in either export before returning another error", () => {
    const key = Keypair.fromRawEd25519Seed(Buffer.alloc(32, 4)).secret();
    expect(parseAliasInput({ first: "bad", second: key })).toMatchObject({ ok: false, code: "secret_key", detail: { source: 2 } });
  });
});
