import { describe, expect, it } from "vitest";
import {
  containsSecretSeed,
  isPublicAccount,
  startsWithSecretPrefix
} from "@/features/recipient-readiness/lib/addresses";
import { alice, secretSeed } from "@/features/recipient-readiness/fixtures/accounts.fixture";

describe("addresses", () => {
  it("accepts a derived public account", () => {
    expect(isPublicAccount(alice)).toBe(true);
  });

  it("rejects a secret on the prefix alone", () => {
    expect(startsWithSecretPrefix(secretSeed)).toBe(true);
    expect(isPublicAccount(secretSeed)).toBe(false);
    expect(startsWithSecretPrefix("Snot-a-full-seed")).toBe(true);
  });

  it("detects a seed token inside pasted text", () => {
    expect(containsSecretSeed(`{"destination":"${secretSeed}"}`)).toBe(true);
    expect(containsSecretSeed(`{"destination":"${alice}"}`)).toBe(false);
  });
});
