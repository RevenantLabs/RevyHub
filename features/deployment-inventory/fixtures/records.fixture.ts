import { Keypair, StrKey } from "@stellar/stellar-sdk";
import { NETWORK_PASSPHRASES } from "@/features/deployment-inventory/schema";

const seed = (byte: number) => Keypair.fromRawEd25519Seed(Buffer.alloc(32, byte));

export const issuer = seed(1).publicKey();
export const secretSeed = seed(3).secret();

export function contractId(byte: number): string {
  return StrKey.encodeContract(Buffer.alloc(32, byte));
}

export function wasmHash(byte: number): string {
  return Buffer.alloc(32, byte).toString("hex");
}

/** Two Wasm contracts that share code at deployment time. */
export const sharedA = contractId(11);
export const sharedB = contractId(12);
export const nativeContract = contractId(13);
export const missingContract = contractId(14);
export const conflictContract = contractId(15);

export const sharedHash = wasmHash(0xaa);
export const upgradedHash = wasmHash(0xbb);
export const missingHash = wasmHash(0xcc);
export const orphanHash = wasmHash(0xdd);

const sampleDocument = {
  network: NETWORK_PASSPHRASES.testnet,
  deployments: [
    {
      contractId: sharedA,
      ledger: "1000",
      source: "ledger 1000 createContract shared-a",
      executable: { variant: "wasm", wasmHash: sharedHash },
      currentWasmHash: sharedHash
    },
    {
      contractId: sharedB,
      ledger: "1001",
      source: "ledger 1001 createContract shared-b",
      executable: { variant: "wasm", wasmHash: sharedHash },
      currentWasmHash: upgradedHash
    },
    {
      contractId: nativeContract,
      ledger: "1002",
      source: "ledger 1002 createStellarAssetContract native",
      executable: { variant: "stellar_asset", asset: "native" }
    },
    {
      contractId: missingContract,
      ledger: "1003",
      source: "ledger 1003 createContract missing-install",
      executable: { variant: "wasm", wasmHash: missingHash },
      currentWasmHash: missingHash
    }
  ],
  installations: [
    {
      wasmHash: sharedHash,
      ledger: "999",
      source: "ledger 999 uploadContractWasm shared"
    },
    {
      wasmHash: upgradedHash,
      ledger: "1100",
      source: "ledger 1100 uploadContractWasm upgraded"
    }
  ]
};

export const sampleJson = JSON.stringify(sampleDocument, null, 2);

export const emptyJson = JSON.stringify(
  { network: "testnet", deployments: [], installations: [] },
  null,
  2
);

export const completeJson = JSON.stringify(
  {
    network: "public",
    deployments: [
      {
        contractId: sharedA,
        ledger: "50",
        source: "create A",
        executable: { variant: "wasm", wasmHash: sharedHash },
        currentWasmHash: sharedHash
      }
    ],
    installations: [{ wasmHash: sharedHash, ledger: "49", source: "upload shared" }]
  },
  null,
  2
);

export const sampleExpected = {
  contractCount: 4,
  wasmContractCount: 3,
  nativeAssetCount: 1,
  reuseCount: 1,
  missingLinkCount: 1,
  codeChangedCount: 1,
  evidence: "incomplete" as const
};
