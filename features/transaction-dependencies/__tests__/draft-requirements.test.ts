import { describe, expect, it } from "vitest";
import { readDecodedDocument } from "@/features/transaction-dependencies/lib/document";
import { extractDocumentRequirements } from "@/features/transaction-dependencies/lib/draft-requirements";
import { parseAccountId, parseAmount, parseAsset } from "@/features/transaction-dependencies/lib/identity";
import {
  excludedOperationDocument,
  internalOrderDocument,
  issuerAccount,
  payeeAccount,
  sampleDocument,
  secretSeed,
  sourceAccount
} from "@/features/transaction-dependencies/fixtures/transactionDependencies.fixture";

function requirementsOf(document: unknown) {
  const parsed = readDecodedDocument(document);
  expect(parsed.ok).toBe(true);
  if (!parsed.ok) throw new Error("document");
  return extractDocumentRequirements(parsed.value);
}

describe("extractDocumentRequirements", () => {
  it("extracts create, trustline and payment requirements from the sample", () => {
    const drafts = requirementsOf(sampleDocument);

    expect(drafts.map((draft) => draft.id)).toEqual([
      "create-payee",
      "open-trustline",
      "pay-payee"
    ]);
    expect(drafts[0]?.produces[0]?.artifact).toEqual({ kind: "account", account: payeeAccount });
    expect(drafts[1]?.produces[0]?.artifact).toMatchObject({
      kind: "trustline",
      account: payeeAccount
    });
    expect(drafts[2]?.requires.some((item) => item.kind === "destination_trustline")).toBe(true);
  });

  it("keeps draft-internal operation order intact", () => {
    const drafts = requirementsOf(internalOrderDocument);
    expect(drafts[0]?.operations.map((operation) => operation.type)).toEqual([
      "createAccount",
      "payment"
    ]);
    expect(drafts[0]?.operations.map((operation) => operation.index)).toEqual([0, 1]);
    expect(
      drafts[0]?.operations[1]?.requires.find((item) => item.kind === "destination_exists")
        ?.satisfiedInternally
    ).toBe(true);
  });

  it("records unsupported operations as exclusions without dropping later ops", () => {
    const drafts = requirementsOf(excludedOperationDocument);
    expect(drafts[0]?.exclusions).toEqual([{ index: 0, type: "manageData" }]);
    expect(drafts[0]?.operations).toHaveLength(1);
    expect(drafts[0]?.operations[0]?.index).toBe(1);
  });
});

describe("identity boundaries", () => {
  it("rejects a secret prefix before checksum work", () => {
    expect(parseAccountId(secretSeed)).toEqual({ ok: false, code: "secret" });
    expect(parseAccountId("Snot-a-real-seed")).toEqual({ ok: false, code: "secret" });
  });

  it("accepts derived fixture addresses and native or issued assets", () => {
    expect(parseAccountId(sourceAccount)).toEqual({ ok: true, value: sourceAccount });
    expect(parseAsset({ code: "XLM" }).ok).toBe(true);
    expect(parseAsset({ code: "USDC", issuer: issuerAccount }).ok).toBe(true);
  });

  it("rejects amounts that are not exact decimal strings", () => {
    expect(parseAmount("1.12345678").ok).toBe(false);
    expect(parseAmount("1e2").ok).toBe(false);
    expect(parseAmount("10.0000000")).toEqual({ ok: true, value: "10.0000000" });
  });
});
