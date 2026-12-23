import { describe, expect, it } from "vitest";
import {
  MAX_DOCUMENT_LENGTH,
  parsePayoutDuplicatesInput
} from "@/features/payout-duplicates/schema";
import {
  annotatedSampleJson,
  emptyBatchesJson,
  incompleteNextJson,
  malformedJson,
  secretDocumentJson,
  secretSeed
} from "@/features/payout-duplicates/fixtures/payoutDuplicates.fixture";

describe("parsePayoutDuplicatesInput", () => {
  it("rejects empty input", () => {
    expect(parsePayoutDuplicatesInput("   ")).toEqual({
      ok: false,
      code: "empty_input",
      detail: { code: "empty_input", issues: [{ path: "document", code: "empty_input" }] }
    });
  });

  it("rejects oversized documents before parsing", () => {
    const result = parsePayoutDuplicatesInput("x".repeat(MAX_DOCUMENT_LENGTH + 1));
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("input_too_large");
  });

  it("rejects malformed JSON", () => {
    const result = parsePayoutDuplicatesInput(malformedJson);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("malformed_json");
  });

  it("accepts the annotated sample", () => {
    const result = parsePayoutDuplicatesInput(annotatedSampleJson);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.earlier.rows).toHaveLength(3);
    expect(result.value.next.rows).toHaveLength(4);
  });

  it("distinguishes empty results from incomplete evidence", () => {
    const empty = parsePayoutDuplicatesInput(emptyBatchesJson);
    expect(empty.ok).toBe(false);
    if (!empty.ok) expect(empty.code).toBe("empty_result");

    const incomplete = parsePayoutDuplicatesInput(incompleteNextJson);
    expect(incomplete.ok).toBe(false);
    if (!incomplete.ok) expect(incomplete.code).toBe("incomplete_evidence");
  });

  it("rejects secret keys without echoing them", () => {
    const result = parsePayoutDuplicatesInput(secretDocumentJson);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("secret_key_rejected");
    expect(JSON.stringify(result)).not.toContain(secretSeed);
  });
});
