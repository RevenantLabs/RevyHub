import { describe, expect, it } from "vitest";
import { effectivePayer, resolvePayers } from "@/features/fee-payer-statement/lib/payer-resolution";
import { normalizeRecord } from "@/features/fee-payer-statement/lib/records";
import {
  classicAccount,
  classicSuccessRecord,
  distinctSourcesBatch,
  duplicateClassicRecord,
  feeBumpInnerRecord,
  feeBumpOuterRecord,
  innerSourceAccount,
  sampleRecords,
  sponsorAccount
} from "@/features/fee-payer-statement/fixtures/feePayerStatement.fixture";

describe("resolvePayers", () => {
  it("uses the classic source as the fee payer", () => {
    const { resolution, issues } = resolvePayers([classicSuccessRecord]);
    expect(issues).toEqual([]);
    expect(resolution.resolved).toHaveLength(1);
    expect(resolution.resolved[0].payer).toBe(classicAccount);
    expect(resolution.resolved[0].kind).toBe("classic");
  });

  it("attributes a fee bump to the outer payer when inner and outer sources differ", () => {
    const { resolution } = resolvePayers(distinctSourcesBatch);
    expect(resolution.resolved).toHaveLength(1);
    expect(resolution.resolved[0].payer).toBe(sponsorAccount);
    expect(resolution.resolved[0].innerSource).toBe(innerSourceAccount);
    expect(resolution.resolved[0].payer).not.toBe(innerSourceAccount);
    expect(resolution.resolved[0].feeCharged).toBe("400");
  });

  it("never counts both inner and outer fees for the same bump", () => {
    const { resolution } = resolvePayers([feeBumpOuterRecord, feeBumpInnerRecord]);
    const total = resolution.resolved.reduce((sum, charge) => sum + BigInt(charge.feeCharged), 0n);
    expect(total).toBe(400n);
    expect(resolution.exclusions).toHaveLength(1);
    expect(resolution.exclusions[0].reason).toBe("inner_outer_pair");
  });

  it("deduplicates a repeated outer transaction identity", () => {
    const { resolution } = resolvePayers([classicSuccessRecord, duplicateClassicRecord]);
    expect(resolution.resolved).toHaveLength(1);
    expect(resolution.resolved[0].feeCharged).toBe("200");
    expect(resolution.exclusions[0].reason).toBe("duplicate_identity");
  });

  it("keeps the sample at four unique charged identities", () => {
    const { resolution } = resolvePayers(sampleRecords);
    expect(resolution.resolved).toHaveLength(4);
    expect(resolution.exclusions).toHaveLength(2);
  });

  it("does not fall back to the inner source when a fee bump has no fee_account", () => {
    const record = { ...feeBumpOuterRecord, fee_account: undefined };
    const normalized = normalizeRecord(record, 1).record;
    expect(normalized).not.toBeNull();
    expect(effectivePayer(normalized!)).toBeNull();

    const { resolution } = resolvePayers([record]);
    expect(resolution.resolved).toHaveLength(0);
    expect(resolution.incomplete[0].reasons).toContain("missing_payer");
  });

  it("rejects a malformed hash with a row and field reference", () => {
    const { issues } = resolvePayers([{ ...classicSuccessRecord, hash: "xyz" }]);
    expect(issues).toEqual([{ row: 1, field: "hash", code: "invalid_hash" }]);
  });
});
