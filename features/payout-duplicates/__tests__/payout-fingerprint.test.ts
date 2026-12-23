import { describe, expect, it } from "vitest";
import { parsePayoutDuplicatesInput } from "@/features/payout-duplicates/schema";
import { fingerprintPayouts } from "@/features/payout-duplicates/lib/payout-fingerprint";
import { normalizeDestination } from "@/features/payout-duplicates/lib/destination";
import { normalizeMemoType } from "@/features/payout-duplicates/lib/memo-type";
import { normalizeNetwork } from "@/features/payout-duplicates/lib/network";
import { parseStroops } from "@/features/payout-duplicates/lib/stroops";
import {
  annotatedSampleJson,
  sampleAlice,
  sampleMuxedOne,
  sampleMuxedTwo
} from "@/features/payout-duplicates/fixtures/payoutDuplicates.fixture";
import { secretSeed } from "@/features/payout-duplicates/fixtures/adverse.fixture";

function fingerprintsFrom(json: string) {
  const parsed = parsePayoutDuplicatesInput(json);
  expect(parsed.ok).toBe(true);
  if (!parsed.ok) throw new Error("expected parsed document");
  return fingerprintPayouts(parsed.value);
}

describe("payout fingerprint normalization", () => {
  it("pads amounts, collapses aliases and preserves batch and row references", () => {
    const result = fingerprintsFrom(annotatedSampleJson);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const first = result.value[0];
    expect(first.source.batchId).toBe("payroll-week-1");
    expect(first.source.rowRef).toBe("1");
    expect(first.source.path).toBe("earlier.rows[0]");
    expect(first.original.amount).toBe("10.5");
    expect(first.normalized.amount).toBe("10.5000000");
    expect(first.normalized.network).toBe("testnet");
    expect(first.normalized.memoType).toBe("none");
    expect(first.normalized.issuer).toBeNull();
    expect(first.key).toContain("10.5000000");
  });

  it("treats 10.5 and 10.5000000 as the same amount identity", () => {
    const result = fingerprintsFrom(annotatedSampleJson);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value[0].key).toBe(result.value[3].key);
  });

  it("keeps differing muxed IDs as distinct destinations", () => {
    const one = normalizeDestination(sampleMuxedOne);
    const two = normalizeDestination(sampleMuxedTwo);
    expect(one.ok && two.ok).toBe(true);
    if (!one.ok || !two.ok) return;
    expect(one.value.destination).not.toBe(two.value.destination);
    expect(one.value.baseDestination).toBe(two.value.baseDestination);
    expect(one.value.muxedId).toBe("1");
    expect(two.value.muxedId).toBe("2");
  });

  it("rejects an eighth decimal place and a non-positive amount", () => {
    expect(parseStroops("1.12345678")).toBeNull();
    expect(parseStroops("0")).toBeNull();
    expect(parseStroops("1e3")).toBeNull();
    expect(parseStroops("1.1234567")).toBe(11_234_567n);
  });

  it("normalizes memo type and network aliases", () => {
    expect(normalizeMemoType("MEMO_TEXT")).toBe("text");
    expect(normalizeMemoType("")).toBe("none");
    expect(normalizeMemoType("shout")).toBeNull();
    expect(normalizeNetwork("mainnet")).toBe("public");
    expect(normalizeNetwork("Test SDF Network ; September 2015")).toBe("testnet");
  });

  it("rejects a secret destination without echoing it", () => {
    const destination = normalizeDestination(secretSeed);
    expect(destination.ok).toBe(false);
    if (destination.ok) return;
    expect(destination.code).toBe("secret_key_rejected");
    expect(JSON.stringify(destination)).not.toContain(secretSeed);
  });

  it("uppercases a lowercase public destination", () => {
    const destination = normalizeDestination(sampleAlice.toLowerCase());
    expect(destination.ok).toBe(true);
    if (!destination.ok) return;
    expect(destination.value.destination).toBe(sampleAlice);
  });
});
