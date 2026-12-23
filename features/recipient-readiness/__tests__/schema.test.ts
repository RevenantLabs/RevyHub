import { describe, expect, it } from "vitest";
import { parseRecipientReadinessInput } from "@/features/recipient-readiness/schema";
import {
  invalidAmountJson,
  sampleJson,
  secretDestinationJson
} from "@/features/recipient-readiness/fixtures/recipientReadiness.fixture";
import { secretSeed } from "@/features/recipient-readiness/fixtures/accounts.fixture";
import { MAX_INPUT_LENGTH } from "@/features/recipient-readiness/lib/limits";

describe("parseRecipientReadinessInput", () => {
  it("rejects empty input", () => {
    const result = parseRecipientReadinessInput("   ");
    expect(result).toMatchObject({ ok: false, code: "empty_input" });
  });

  it("bounds input size before parsing", () => {
    const result = parseRecipientReadinessInput("x".repeat(MAX_INPUT_LENGTH + 1));
    expect(result).toMatchObject({ ok: false, code: "input_too_large" });
  });

  it("parses the annotated sample", () => {
    const result = parseRecipientReadinessInput(sampleJson);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.payments).toHaveLength(7);
  });

  it("reports an invalid amount with a row and field reference", () => {
    const result = parseRecipientReadinessInput(invalidAmountJson);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe("invalid_amount");
      expect(result.detail?.[0]).toMatchObject({
        row: 1,
        field: "payments[0].amount"
      });
    }
  });

  it("rejects a secret key without echoing it", () => {
    const result = parseRecipientReadinessInput(secretDestinationJson);
    expect(result).toMatchObject({ ok: false, code: "secret_key" });
    expect(JSON.stringify(result)).not.toContain(secretSeed);
  });
});
