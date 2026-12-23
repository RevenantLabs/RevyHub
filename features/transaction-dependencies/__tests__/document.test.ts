import { describe, expect, it } from "vitest";
import { readDecodedDocument } from "@/features/transaction-dependencies/lib/document";
import {
  invalidAddressDocument,
  sampleDocument
} from "@/features/transaction-dependencies/fixtures/transactionDependencies.fixture";

describe("readDecodedDocument", () => {
  it("reads the sample document", () => {
    const result = readDecodedDocument(sampleDocument);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.drafts).toHaveLength(3);
      expect(result.value.network).toBe("testnet");
    }
  });

  it("reports an invalid destination with a field path", () => {
    const result = readDecodedDocument(invalidAddressDocument);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe("invalid_document");
      expect(result.detail).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: "drafts[0].operations[0].destination",
            code: "invalid_address"
          })
        ])
      );
    }
  });

  it("rejects an unsupported format", () => {
    expect(readDecodedDocument({ format: "other", network: "testnet", drafts: [] })).toEqual({
      ok: false,
      code: "unsupported_format"
    });
  });
});
