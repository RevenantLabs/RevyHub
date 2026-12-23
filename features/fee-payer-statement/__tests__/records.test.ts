import { describe, expect, it } from "vitest";
import { extractRecords, normalizeRecord } from "@/features/fee-payer-statement/lib/records";
import {
  classicSuccessRecord,
  feeBumpInnerRecord,
  secretSeed
} from "@/features/fee-payer-statement/fixtures/feePayerStatement.fixture";

describe("extractRecords", () => {
  it("reads a bare array, a records wrapper and a Horizon collection", () => {
    expect(extractRecords([classicSuccessRecord]).ok).toBe(true);
    expect(extractRecords({ records: [classicSuccessRecord] }).ok).toBe(true);
    expect(extractRecords({ _embedded: { records: [classicSuccessRecord] } }).ok).toBe(true);
    expect(extractRecords(classicSuccessRecord).ok).toBe(true);
  });

  it("rejects a JSON value that is not a batch", () => {
    expect(extractRecords({ hello: true })).toEqual({ ok: false, code: "invalid_shape" });
  });
});

describe("normalizeRecord", () => {
  it("classifies an inner fee-bump record from fee_bump_transaction.hash", () => {
    const result = normalizeRecord(feeBumpInnerRecord, 1);
    expect(result.issues).toEqual([]);
    expect(result.record?.kind).toBe("fee_bump_inner");
    expect(result.record?.outerIdentity).toBe(feeBumpInnerRecord.fee_bump_transaction.hash);
  });

  it("refuses a secret key on the prefix without echoing it", () => {
    const result = normalizeRecord({ ...classicSuccessRecord, source_account: secretSeed }, 2);
    expect(result.issues[0]).toEqual({
      row: 2,
      field: "source_account",
      code: "secret_key_field"
    });
    expect(JSON.stringify(result)).not.toContain(secretSeed);
  });

  it("rejects a float fee_charged", () => {
    const result = normalizeRecord({ ...classicSuccessRecord, fee_charged: 200.5 }, 1);
    expect(result.issues[0].code).toBe("invalid_fee_charged");
  });
});
