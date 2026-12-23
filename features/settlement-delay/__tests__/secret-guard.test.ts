import { describe, expect, it } from "vitest";
import { looksLikeSecretKey, rawContainsSecretKey } from "@/features/settlement-delay/lib/secret-guard";
import { secretSeed } from "@/features/settlement-delay/fixtures/settlementDelay.fixture";

describe("secret-guard", () => {
  it("rejects a value that starts with S", () => {
    expect(looksLikeSecretKey(secretSeed)).toBe(true);
    expect(looksLikeSecretKey("  SABC")).toBe(true);
  });

  it("does not treat a public hash as a secret", () => {
    expect(looksLikeSecretKey("aa".repeat(32))).toBe(false);
  });

  it("finds a secret token in raw pasted text", () => {
    expect(rawContainsSecretKey(`{"note":"${secretSeed}"}`)).toBe(true);
    expect(rawContainsSecretKey('{"network":"testnet"}')).toBe(false);
  });
});
