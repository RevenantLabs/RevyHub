import { describe, expect, it } from "vitest";
import { buildRecipientIndex } from "@/features/recipient-readiness/lib/recipient-index";
import { parseRecipientReadinessInput } from "@/features/recipient-readiness/schema";
import {
  missingSnapshotJson,
  sampleJson
} from "@/features/recipient-readiness/fixtures/recipientReadiness.fixture";
import { alice, dave, erin, issuer } from "@/features/recipient-readiness/fixtures/accounts.fixture";

function documentFrom(raw: string) {
  const parsed = parseRecipientReadinessInput(raw);
  if (!parsed.ok) throw new Error(parsed.code);
  return parsed.value;
}

describe("buildRecipientIndex", () => {
  it("joins a payment to its destination snapshot and trustline", () => {
    const document = documentFrom(sampleJson);
    const index = buildRecipientIndex(document.asset, document.payments, document.snapshots);
    const aliceRow = index.find((row) => row.destination === alice);

    expect(aliceRow?.joinKind).toBe("joined");
    expect(aliceRow?.trustline?.assetCode).toBe("CREDIT");
    expect(aliceRow?.snapshot?.accountId).toBe(alice);
  });

  it("keeps a missing snapshot distinct from a missing trustline", () => {
    const document = documentFrom(sampleJson);
    const index = buildRecipientIndex(document.asset, document.payments, document.snapshots);

    expect(index.find((row) => row.destination === dave)?.joinKind).toBe("missing_snapshot");
    expect(index.find((row) => row.destination === erin)?.joinKind).toBe("missing_trustline");
  });

  it("marks a payment to the issuer without requiring a trustline", () => {
    const document = documentFrom(sampleJson);
    const index = buildRecipientIndex(document.asset, document.payments, document.snapshots);
    expect(index.find((row) => row.destination === issuer)?.joinKind).toBe("issuer");
  });

  it("treats an omitted destination as a missing snapshot", () => {
    const document = documentFrom(missingSnapshotJson);
    const index = buildRecipientIndex(document.asset, document.payments, document.snapshots);
    expect(index).toHaveLength(1);
    expect(index[0].joinKind).toBe("missing_snapshot");
    expect(index[0].snapshot).toBeNull();
  });
});
