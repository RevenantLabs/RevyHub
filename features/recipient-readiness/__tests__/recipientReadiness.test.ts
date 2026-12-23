import { describe, expect, it } from "vitest";
import { runRecipientReadiness } from "@/features/recipient-readiness/lib/recipientReadiness";
import { parseRecipientReadinessInput } from "@/features/recipient-readiness/schema";
import {
  emptyPaymentsJson,
  sampleJson
} from "@/features/recipient-readiness/fixtures/recipientReadiness.fixture";

function reportFrom(raw: string) {
  const parsed = parseRecipientReadinessInput(raw);
  if (!parsed.ok) throw new Error(parsed.code);
  const report = runRecipientReadiness(parsed.value);
  if (!report.ok) throw new Error(report.code);
  return report.value;
}

describe("runRecipientReadiness", () => {
  it("marks the sample as incomplete evidence because one snapshot is missing", () => {
    const report = reportFrom(sampleJson);
    expect(report.kind).toBe("incomplete_evidence");
    expect(report.incompleteCount).toBe(1);
    expect(report.readyCount).toBe(3);
    expect(report.blockedCount).toBe(3);
  });

  it("returns an empty result for a valid document with no payments", () => {
    const report = reportFrom(emptyPaymentsJson);
    expect(report.kind).toBe("empty");
    expect(report.ledger).toHaveLength(0);
  });
});
