import { Keypair } from "@stellar/stellar-sdk";
import { NORMAL_CONTRACT_A } from "@/features/soroban-storage-key-collision-auditor/fixtures/normal.fixture";

export const syntheticSecretSeed = Keypair.fromRawEd25519Seed(
  Buffer.alloc(32, 66),
).secret();

/**
 * Boundary batch containing:
 * - symbol "vault" vs string "vault" (MUST stay separate, not collide)
 * - nested vec collision
 * - malformed row preserved alongside valid entries without discarding valid rows
 */
export const boundaryBatchJson = JSON.stringify(
  [
    {
      id: "row-sym",
      contractId: NORMAL_CONTRACT_A,
      durability: "persistent",
      keyType: "symbol",
      key: "vault",
    },
    {
      id: "row-str",
      contractId: NORMAL_CONTRACT_A,
      durability: "persistent",
      keyType: "string",
      key: "vault",
    },
    {
      id: "row-vec-1",
      contractId: NORMAL_CONTRACT_A,
      durability: "persistent",
      keyType: "vec",
      key: [{ keyType: "symbol", key: "bal" }, { keyType: "u32", key: 7 }],
    },
    {
      id: "row-vec-2",
      contractId: NORMAL_CONTRACT_A,
      durability: "persistent",
      keyType: "vec",
      key: [{ keyType: "symbol", key: "bal" }, { keyType: "u32", key: 7 }],
    },
    {
      id: "row-bad",
      contractId: "not-a-contract-id",
      durability: "persistent",
      keyType: "symbol",
      key: "ignored",
    },
  ],
  null,
  2,
);
