import { describe, expect, it } from "vitest";
import {
  fill,
  formatAsset,
  formatEvidence,
  formatExecutable,
  formatLedger,
  formatLocation,
  formatNetwork,
  formatSource
} from "@/features/deployment-inventory/lib/format";
import { issuer, sharedHash } from "@/features/deployment-inventory/fixtures/records.fixture";

describe("format helpers", () => {
  it("keeps ledgers and hashes exact", () => {
    expect(formatLedger("1000")).toBe("1000");
    expect(formatExecutable({ variant: "wasm", wasmHash: sharedHash.toUpperCase() })).toContain(sharedHash);
  });

  it("preserves asset identity", () => {
    expect(formatAsset({ kind: "native", code: "XLM", issuer: null })).toBe("XLM (native)");
    expect(formatAsset({ kind: "credit", code: "USDC", issuer })).toBe(`USDC:${issuer}`);
  });

  it("names network, evidence, sources and error locations", () => {
    expect(formatNetwork({ id: "testnet", passphrase: "x" })).toBe("Test network");
    expect(formatEvidence("empty")).toBe("No records supplied");
    expect(formatEvidence("incomplete")).toBe("Some links or current hashes are missing");
    expect(formatSource({ collection: "deployments", index: 2, source: "create" })).toBe("Deployment 2: create");
    expect(formatLocation({ collection: "deployments", index: 1, field: "contractId" })).toBe(
      "deployments, row 1, contractId"
    );
    expect(fill("File: {name}", { name: "a.json" })).toBe("File: a.json");
  });
});
