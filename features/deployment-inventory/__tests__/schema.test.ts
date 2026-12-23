import { describe, expect, it } from "vitest";
import {
  boundRawInput,
  displayFileName,
  parseAsset,
  parseContractId,
  parseNetwork,
  parseWasmHash
} from "@/features/deployment-inventory/schema";
import { issuer, secretSeed, sharedA, sharedHash } from "@/features/deployment-inventory/fixtures/records.fixture";

describe("parseNetwork", () => {
  it("accepts aliases and preserves the passphrase", () => {
    expect(parseNetwork("testnet")).toMatchObject({
      ok: true,
      value: { id: "testnet", passphrase: "Test SDF Network ; September 2015" }
    });
    expect(parseNetwork("Public Global Stellar Network ; September 2015")).toMatchObject({
      ok: true,
      value: { id: "public" }
    });
  });

  it("rejects an unknown network", () => {
    expect(parseNetwork("futurenet")).toMatchObject({ ok: false, code: "invalid_network" });
  });
});

describe("identity parsers", () => {
  it("normalises Wasm hashes to lowercase hex", () => {
    expect(parseWasmHash(sharedHash.toUpperCase())).toEqual({ ok: true, value: sharedHash });
    expect(parseWasmHash("zz").ok).toBe(false);
  });

  it("accepts a derived contract ID and refuses a secret seed", () => {
    expect(parseContractId(sharedA).ok).toBe(true);
    const rejected = parseContractId(secretSeed);
    expect(rejected).toEqual({ ok: false, code: "secret_key_rejected" });
    expect(JSON.stringify(rejected)).not.toContain(secretSeed);
  });

  it("preserves a credit asset issuer", () => {
    expect(parseAsset({ code: "USDC", issuer })).toEqual({
      ok: true,
      value: { kind: "credit", code: "USDC", issuer }
    });
    expect(parseAsset("native")).toEqual({
      ok: true,
      value: { kind: "native", code: "XLM", issuer: null }
    });
  });
});

describe("displayFileName", () => {
  it("never echoes a secret-shaped name", () => {
    expect(displayFileName(`${secretSeed}.json`)).toBe("inventory.json");
    expect(displayFileName("records.json")).toBe("records.json");
  });
});

describe("boundRawInput", () => {
  it("does not parse JSON when a seed is present", () => {
    expect(boundRawInput(`{"network":"${secretSeed}"}`)).toEqual({ ok: false, code: "secret_key_rejected" });
  });
});
