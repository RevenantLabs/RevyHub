import { NETWORK_PASSPHRASES } from "@/features/deployment-inventory/schema";
import {
  conflictContract,
  issuer,
  missingContract,
  missingHash,
  orphanHash,
  sampleJson,
  secretSeed,
  sharedA,
  sharedHash
} from "@/features/deployment-inventory/fixtures/records.fixture";

export { secretSeed, sampleJson };

export const secretOnly = secretSeed;

export const secretInsideJson = JSON.stringify({
  network: "testnet",
  deployments: [
    {
      contractId: secretSeed,
      ledger: "1",
      source: "create",
      executable: { variant: "wasm", wasmHash: sharedHash },
      currentWasmHash: sharedHash
    }
  ],
  installations: []
});

export const ledgerAsNumber = JSON.stringify({
  network: "testnet",
  deployments: [
    {
      contractId: sharedA,
      ledger: 1000,
      source: "create",
      executable: { variant: "wasm", wasmHash: sharedHash }
    }
  ],
  installations: []
});

export const unsupportedVariant = JSON.stringify({
  network: "testnet",
  deployments: [
    {
      contractId: sharedA,
      ledger: "1",
      source: "create",
      executable: { variant: "token", wasmHash: sharedHash }
    }
  ],
  installations: []
});

export const invalidContractRow = JSON.stringify({
  network: "testnet",
  deployments: [
    {
      contractId: "not-a-contract",
      ledger: "1",
      source: "create",
      executable: { variant: "wasm", wasmHash: sharedHash }
    }
  ],
  installations: []
});

export const conflictingDeployments = JSON.stringify({
  network: NETWORK_PASSPHRASES.testnet,
  deployments: [
    {
      contractId: conflictContract,
      ledger: "10",
      source: "first create",
      executable: { variant: "wasm", wasmHash: sharedHash },
      currentWasmHash: sharedHash
    },
    {
      contractId: conflictContract,
      ledger: "11",
      source: "second create",
      executable: { variant: "wasm", wasmHash: missingHash },
      currentWasmHash: missingHash
    }
  ],
  installations: [
    { wasmHash: sharedHash, ledger: "9", source: "upload shared" },
    { wasmHash: missingHash, ledger: "8", source: "upload missing-hash" }
  ]
});

export const conflictingInstallations = JSON.stringify({
  network: "testnet",
  deployments: [
    {
      contractId: missingContract,
      ledger: "20",
      source: "create",
      executable: { variant: "wasm", wasmHash: sharedHash },
      currentWasmHash: sharedHash
    }
  ],
  installations: [
    { wasmHash: sharedHash, ledger: "18", source: "upload first" },
    { wasmHash: sharedHash, ledger: "19", source: "upload second" }
  ]
});

export const creditAssetJson = JSON.stringify({
  network: "testnet",
  deployments: [
    {
      contractId: sharedA,
      ledger: "7",
      source: "create USDC SAC",
      executable: { variant: "stellar_asset", asset: { code: "USDC", issuer } }
    }
  ],
  installations: []
});

export const orphanInstallationJson = JSON.stringify({
  network: "testnet",
  deployments: [
    {
      contractId: sharedA,
      ledger: "7",
      source: "create",
      executable: { variant: "wasm", wasmHash: sharedHash },
      currentWasmHash: sharedHash
    }
  ],
  installations: [
    { wasmHash: sharedHash, ledger: "6", source: "upload shared" },
    { wasmHash: orphanHash, ledger: "5", source: "upload unused" }
  ]
});

export const unknownCurrentJson = JSON.stringify({
  network: "testnet",
  deployments: [
    {
      contractId: sharedA,
      ledger: "7",
      source: "create",
      executable: { variant: "wasm", wasmHash: sharedHash }
    }
  ],
  installations: [{ wasmHash: sharedHash, ledger: "6", source: "upload shared" }]
});

export function oversizedText(): string {
  return `{${"x".repeat(256_001)}`;
}
