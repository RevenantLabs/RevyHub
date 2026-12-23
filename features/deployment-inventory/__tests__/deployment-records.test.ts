import { describe, expect, it } from "vitest";
import { indexInventory, parseDeployment, parseInstallation } from "@/features/deployment-inventory/lib/deployment-records";
import { boundRawInput, containsSecretKey, parseLedger } from "@/features/deployment-inventory/schema";
import {
  nativeContract,
  sampleJson,
  sharedA,
  sharedHash,
  secretSeed
} from "@/features/deployment-inventory/fixtures/records.fixture";
import {
  invalidContractRow,
  ledgerAsNumber,
  oversizedText,
  secretInsideJson,
  secretOnly,
  unsupportedVariant
} from "@/features/deployment-inventory/fixtures/boundary.fixture";
import { emptyJson } from "@/features/deployment-inventory/fixtures/records.fixture";

describe("boundRawInput", () => {
  it("rejects a secret seed before any other check and never returns it", () => {
    const result = boundRawInput(secretOnly);
    expect(result).toEqual({ ok: false, code: "secret_key_rejected" });
    expect(JSON.stringify(result)).not.toContain(secretSeed);
    expect(containsSecretKey(secretOnly)).toBe(true);
  });

  it("rejects empty and oversized input", () => {
    expect(boundRawInput("   ")).toEqual({ ok: false, code: "empty_input" });
    expect(boundRawInput(oversizedText())).toEqual({ ok: false, code: "too_large" });
  });
});

describe("parseLedger", () => {
  it("keeps ledger sequences as strings and refuses JSON numbers", () => {
    expect(parseLedger("1000")).toEqual({ ok: true, value: "1000" });
    expect(parseLedger(1000)).toMatchObject({ ok: false, detail: { reason: "ledger_must_be_string" } });
    expect(parseLedger("0").ok).toBe(false);
  });
});

describe("indexInventory", () => {
  it("indexes contract IDs, ledgers, variants, hashes and sources from the sample", () => {
    const result = indexInventory(sampleJson);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.network.id).toBe("testnet");
    expect(result.value.deployments).toHaveLength(4);
    expect(result.value.deployments[0]).toMatchObject({
      contractId: sharedA,
      ledger: "1000",
      source: "ledger 1000 createContract shared-a",
      executable: { variant: "wasm", wasmHash: sharedHash },
      currentWasmHash: sharedHash
    });
    expect(result.value.deployments[2]).toMatchObject({
      contractId: nativeContract,
      executable: { variant: "stellar_asset", asset: { kind: "native", code: "XLM", issuer: null } },
      currentWasmHash: null
    });
    expect(result.value.installations).toHaveLength(2);
  });

  it("accepts a valid empty document", () => {
    const result = indexInventory(emptyJson);
    expect(result.ok && result.value.deployments).toEqual([]);
  });

  it("names the invalid row and field", () => {
    expect(indexInventory(invalidContractRow)).toMatchObject({
      ok: false,
      code: "invalid_record",
      detail: { collection: "deployments", index: 1, field: "contractId" }
    });
    expect(indexInventory(ledgerAsNumber)).toMatchObject({
      ok: false,
      code: "invalid_record",
      detail: { collection: "deployments", index: 1, field: "ledger" }
    });
  });

  it("refuses an unsupported executable variant", () => {
    expect(indexInventory(unsupportedVariant)).toMatchObject({
      ok: false,
      code: "unsupported_variant",
      detail: { collection: "deployments", index: 1 }
    });
  });

  it("rejects a secret inside a record without echoing it", () => {
    const result = indexInventory(secretInsideJson);
    expect(result).toMatchObject({ ok: false, code: "secret_key_rejected" });
    expect(JSON.stringify(result)).not.toContain(secretSeed);
  });
});

describe("parseDeployment and parseInstallation", () => {
  it("rejects a non-object row", () => {
    expect(parseDeployment("x", 1)).toMatchObject({ ok: false, detail: { index: 1 } });
    expect(parseInstallation(null, 2)).toMatchObject({ ok: false, detail: { index: 2 } });
  });
});
