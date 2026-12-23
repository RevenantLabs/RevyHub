import { describe, expect, it } from "vitest";
import {
  MAX_INPUT_LENGTH,
  MAX_SUBMISSIONS,
  parseSettlementDelayInput
} from "@/features/settlement-delay/schema";
import {
  emptyJson,
  hashOrdinary,
  invalidHashJson,
  secretFieldJson,
  secretSeed,
  singleJson
} from "@/features/settlement-delay/fixtures/settlementDelay.fixture";

describe("parseSettlementDelayInput", () => {
  it("accepts a valid document", () => {
    const result = parseSettlementDelayInput(singleJson);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.submissions[0].hash).toBe(
      JSON.parse(singleJson).submissions[0].hash
    );
  });

  it("rejects empty input", () => {
    expect(parseSettlementDelayInput("   ")).toEqual({ ok: false, code: "empty_input" });
  });

  it("bounds length before parsing", () => {
    const oversized = `{${"a".repeat(MAX_INPUT_LENGTH)}}`;
    expect(parseSettlementDelayInput(oversized)).toEqual({ ok: false, code: "input_too_large" });
  });

  it("rejects binary content", () => {
    expect(parseSettlementDelayInput(`{${String.fromCharCode(0)}}`)).toEqual({
      ok: false,
      code: "invalid_input"
    });
  });

  it("rejects a secret key without echoing it", () => {
    const result = parseSettlementDelayInput(secretSeed);
    expect(result).toEqual({ ok: false, code: "secret_key_rejected" });
    expect(JSON.stringify(result)).not.toContain(secretSeed);
  });

  it("rejects a secret key in a record field without echoing it", () => {
    const result = parseSettlementDelayInput(secretFieldJson);
    expect(result).toEqual({ ok: false, code: "secret_key_rejected" });
    expect(JSON.stringify(result)).not.toContain(secretSeed);
  });

  it("reports a row and field for an invalid hash", () => {
    const result = parseSettlementDelayInput(invalidHashJson);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("invalid_records");
    expect(result.detail?.[0]).toMatchObject({
      collection: "submissions",
      index: 1,
      field: "hash",
      code: "invalid_hash"
    });
  });

  it("rejects JSON numbers for timestamps so integers stay exact", () => {
    const json = JSON.stringify({
      submissions: [{ network: "testnet", hash: hashOrdinary, submittedAt: 1000 }],
      confirmations: []
    });
    const result = parseSettlementDelayInput(json);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("invalid_records");
    expect(result.detail?.[0]?.field).toBe("submittedAt");
  });

  it("accepts an ISO-8601 timestamp with a zone", () => {
    const json = JSON.stringify({
      submissions: [
        { network: "testnet", hash: hashOrdinary, submittedAt: "2026-01-01T00:00:00.000Z" }
      ],
      confirmations: [
        { network: "testnet", hash: hashOrdinary, confirmedAt: "2026-01-01T00:00:00.500Z" }
      ]
    });
    const result = parseSettlementDelayInput(json);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.submissions[0].submittedAtMs).toBe(String(Date.parse("2026-01-01T00:00:00.000Z")));
  });

  it("accepts empty arrays as a valid document", () => {
    expect(parseSettlementDelayInput(emptyJson).ok).toBe(true);
  });

  it("rejects a document that is missing an array", () => {
    const result = parseSettlementDelayInput("{}");
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("invalid_shape");
  });

  it("rejects too many submission rows", () => {
    const submissions = Array.from({ length: MAX_SUBMISSIONS + 1 }, () => ({
      network: "testnet",
      hash: hashOrdinary,
      submittedAt: "1000"
    }));
    const result = parseSettlementDelayInput(JSON.stringify({ submissions, confirmations: [] }));
    expect(result).toEqual({ ok: false, code: "too_many_records" });
  });
});
