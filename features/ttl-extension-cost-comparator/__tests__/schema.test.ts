import { Networks } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import {
  MAX_SIMULATION_TEXT_LENGTH,
  parseTtlComparatorInput,
} from "@/features/ttl-extension-cost-comparator/schema";
import { syntheticSecretSeed } from "@/features/ttl-extension-cost-comparator/fixtures/boundary.fixture";
import {
  normalBaselineBundle,
  normalCandidateBundle,
} from "@/features/ttl-extension-cost-comparator/fixtures/normal.fixture";

describe("ttl-extension-cost-comparator schema", () => {
  it("accepts bounded valid baseline, candidate, and passphrase", () => {
    const res = parseTtlComparatorInput({
      baselineBundle: normalBaselineBundle,
      candidateBundle: normalCandidateBundle,
      networkPassphrase: Networks.TESTNET,
    });
    expect(res.ok).toBe(true);
  });

  it("rejects empty inputs, secret seeds, and oversized bundles", () => {
    expect(
      parseTtlComparatorInput({
        baselineBundle: "",
        candidateBundle: normalCandidateBundle,
        networkPassphrase: Networks.TESTNET,
      }),
    ).toMatchObject({ ok: false, code: "empty_input" });

    expect(
      parseTtlComparatorInput({
        baselineBundle: syntheticSecretSeed,
        candidateBundle: normalCandidateBundle,
        networkPassphrase: Networks.TESTNET,
      }),
    ).toMatchObject({ ok: false, code: "invalid_input" });

    expect(
      parseTtlComparatorInput({
        baselineBundle: "a".repeat(MAX_SIMULATION_TEXT_LENGTH + 1),
        candidateBundle: normalCandidateBundle,
        networkPassphrase: Networks.TESTNET,
      }),
    ).toMatchObject({ ok: false, code: "too_large" });
  });
});
