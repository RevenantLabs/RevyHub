import { describe, expect, it } from "vitest";
import {
  MAX_SNAPSHOT_TEXT_LENGTH,
  parseSponsorshipAuditInput,
  parseXlmToStroopsString,
} from "@/features/sponsorship-transfer-impact-auditor/schema";
import { syntheticSecretSeed } from "@/features/sponsorship-transfer-impact-auditor/fixtures/boundary.fixture";
import {
  NORMAL_BASE_RESERVE_XLM,
  normalAfterSnapshot,
  normalBeforeSnapshot,
} from "@/features/sponsorship-transfer-impact-auditor/fixtures/normal.fixture";

describe("parseSponsorshipAuditInput", () => {
  it("accepts valid snapshot bundles and exact decimal base reserves", () => {
    const res = parseSponsorshipAuditInput({
      beforeSnapshot: normalBeforeSnapshot,
      afterSnapshot: normalAfterSnapshot,
      baseReserveXlm: NORMAL_BASE_RESERVE_XLM,
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.baseReserveStroops).toBe("5000000");
    }
  });

  it("rejects empty snapshots or empty base reserve", () => {
    const res = parseSponsorshipAuditInput({
      beforeSnapshot: "  ",
      afterSnapshot: normalAfterSnapshot,
      baseReserveXlm: "0.5",
    });
    expect(res).toEqual({ ok: false, code: "empty_input", detail: undefined });
  });

  it("rejects zero, negative, or over-precision base reserves", () => {
    expect(parseXlmToStroopsString("0")).toBeNull();
    expect(parseXlmToStroopsString("-0.5")).toBeNull();
    expect(parseXlmToStroopsString("0.12345678")).toBeNull();
    expect(parseXlmToStroopsString("1.25")).toBe("12500000");
  });

  it("rejects inputs containing a secret seed", () => {
    const res = parseSponsorshipAuditInput({
      beforeSnapshot: syntheticSecretSeed,
      afterSnapshot: normalAfterSnapshot,
      baseReserveXlm: "0.5",
    });
    expect(res).toEqual({ ok: false, code: "invalid_input", detail: undefined });
  });

  it("rejects oversized snapshots before decoding", () => {
    const res = parseSponsorshipAuditInput({
      beforeSnapshot: "A".repeat(MAX_SNAPSHOT_TEXT_LENGTH + 1),
      afterSnapshot: normalAfterSnapshot,
      baseReserveXlm: "0.5",
    });
    expect(res).toEqual({ ok: false, code: "too_large", detail: undefined });
  });
});
