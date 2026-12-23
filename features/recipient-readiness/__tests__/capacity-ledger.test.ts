import { describe, expect, it } from "vitest";
import { buildCapacityLedger } from "@/features/recipient-readiness/lib/capacity-ledger";
import { buildRecipientIndex } from "@/features/recipient-readiness/lib/recipient-index";
import { parseRecipientReadinessInput } from "@/features/recipient-readiness/schema";
import {
  cumulativeCapacityJson,
  expectedSampleVerdicts,
  missingSnapshotJson,
  restrictedTrustlineJson,
  sampleJson
} from "@/features/recipient-readiness/fixtures/recipientReadiness.fixture";

function ledgerFrom(raw: string) {
  const parsed = parseRecipientReadinessInput(raw);
  if (!parsed.ok) throw new Error(parsed.code);
  const index = buildRecipientIndex(parsed.value.asset, parsed.value.payments, parsed.value.snapshots);
  return buildCapacityLedger(index);
}

describe("buildCapacityLedger", () => {
  it("matches the annotated sample verdicts in row order", () => {
    const ledger = ledgerFrom(sampleJson);
    expect(ledger.map((line) => line.verdict)).toEqual([...expectedSampleVerdicts]);
  });

  it("lets two rows fit alone but fails the second when they share capacity", () => {
    const ledger = ledgerFrom(cumulativeCapacityJson);
    expect(ledger[0].verdict).toBe("ready");
    expect(ledger[1].verdict).toBe("capacity_shortfall");
    expect(ledger[1].remainingBefore).toBe("4.0000000");
    expect(ledger[1].shortfall).toBe("2.0000000");
  });

  it("classifies a restricted trustline as an authorization blocker", () => {
    const ledger = ledgerFrom(restrictedTrustlineJson);
    expect(ledger[0].verdict).toBe("authorization_blocker");
  });

  it("classifies a destination with no snapshot as missing evidence", () => {
    const ledger = ledgerFrom(missingSnapshotJson);
    expect(ledger[0].verdict).toBe("missing_snapshot");
  });

  it("subtracts buying liabilities before deciding a row fits", () => {
    const ledger = ledgerFrom(sampleJson);
    expect(ledger[0].buyingLiabilities).toBe("1.0000000");
    expect(ledger[0].remainingBefore).toBe("7.0000000");
    expect(ledger[0].remainingAfter).toBe("4.0000000");
  });
});
