import { StrKey, xdr } from "@stellar/stellar-sdk";

const contractBytesA = Buffer.alloc(32, 41);
const contractBytesB = Buffer.alloc(32, 42);

export const NORMAL_CONTRACT_A = StrKey.encodeContract(contractBytesA);
export const NORMAL_CONTRACT_B = StrKey.encodeContract(contractBytesB);

export const rawSymbolLedgerKeyXdr = xdr.LedgerKey.contractData(
  new xdr.LedgerKeyContractData({
    contract: xdr.ScAddress.scAddressTypeContract(contractBytesA),
    key: xdr.ScVal.scvSymbol("total_supply"),
    durability: xdr.ContractDataDurability.persistent(),
  }),
).toXDR("base64");

/**
 * Normal batch proving:
 * - XDR key and typed symbol descriptor on Contract A persistent COLLIDE
 * - Identical symbol key on Contract A temporary does NOT collide (different durability)
 * - Identical symbol key on Contract B persistent does NOT collide (different contract)
 */
export const normalCollisionBatchJson = JSON.stringify(
  [
    { id: "row-xdr-a", ledgerKeyXdr: rawSymbolLedgerKeyXdr },
    {
      id: "row-typed-a",
      contractId: NORMAL_CONTRACT_A,
      durability: "persistent",
      keyType: "symbol",
      key: "total_supply",
    },
    {
      id: "row-temp-a",
      contractId: NORMAL_CONTRACT_A,
      durability: "temporary",
      keyType: "symbol",
      key: "total_supply",
    },
    {
      id: "row-contract-b",
      contractId: NORMAL_CONTRACT_B,
      durability: "persistent",
      keyType: "symbol",
      key: "total_supply",
    },
  ],
  null,
  2,
);
