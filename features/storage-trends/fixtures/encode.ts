import { StrKey, nativeToScVal, xdr } from "@stellar/stellar-sdk";
import { Buffer } from "buffer";
import type { Durability } from "@/features/storage-trends/types";

const VOID_EXT = Buffer.alloc(4);

export function contractIdFromByte(byte: number): string {
  return StrKey.encodeContract(Buffer.alloc(32, byte));
}

function scAddress(contractId: string): xdr.ScAddress {
  return xdr.ScAddress.scAddressTypeContract(StrKey.decodeContract(contractId));
}

function durabilityOf(durability: Durability): xdr.ContractDataDurability {
  return durability === "temporary"
    ? xdr.ContractDataDurability.temporary()
    : xdr.ContractDataDurability.persistent();
}

export interface EncodedRow {
  ledgerKeyXdr: string;
  ledgerEntryXdr: string;
  encodedBytes: string;
}

/** Builds a canonical contract-data ledger key and entry from public values. */
export function encodeContractData(options: {
  contractId: string;
  key: string;
  value: string | number;
  durability?: Durability;
  lastModifiedLedgerSeq: number;
  valueType?: "symbol" | "u32" | "string" | "bytes";
}): EncodedRow {
  const durability = durabilityOf(options.durability ?? "persistent");
  const key = nativeToScVal(options.key, { type: "symbol" });
  const valueType = options.valueType ?? (typeof options.value === "number" ? "u32" : "string");
  const val =
    valueType === "u32"
      ? nativeToScVal(options.value, { type: "u32" })
      : valueType === "bytes"
        ? nativeToScVal(Buffer.from(String(options.value), "utf8"), { type: "bytes" })
        : nativeToScVal(String(options.value), { type: "string" });

  const ledgerKey = xdr.LedgerKey.contractData(
    new xdr.LedgerKeyContractData({
      contract: scAddress(options.contractId),
      key,
      durability
    })
  );

  const ledgerEntry = new xdr.LedgerEntry({
    lastModifiedLedgerSeq: options.lastModifiedLedgerSeq,
    data: xdr.LedgerEntryData.contractData(
      new xdr.ContractDataEntry({
        ext: xdr.ExtensionPoint.fromXDR(VOID_EXT),
        contract: scAddress(options.contractId),
        key,
        durability,
        val
      })
    ),
    ext: xdr.LedgerEntryExt.fromXDR(VOID_EXT)
  });

  const ledgerEntryXdr = ledgerEntry.toXDR("base64");
  return {
    ledgerKeyXdr: ledgerKey.toXDR("base64"),
    ledgerEntryXdr,
    encodedBytes: String(Buffer.from(ledgerEntryXdr, "base64").length)
  };
}

export function encodeTtlKey(): { ledgerKeyXdr: string; ledgerEntryXdr: string } {
  const ledgerKey = xdr.LedgerKey.ttl(new xdr.LedgerKeyTtl({ keyHash: Buffer.alloc(32, 7) }));
  const ledgerEntry = new xdr.LedgerEntry({
    lastModifiedLedgerSeq: 1,
    data: xdr.LedgerEntryData.ttl(new xdr.TtlEntry({ keyHash: Buffer.alloc(32, 7), liveUntilLedgerSeq: 100 })),
    ext: xdr.LedgerEntryExt.fromXDR(VOID_EXT)
  });
  return {
    ledgerKeyXdr: ledgerKey.toXDR("base64"),
    ledgerEntryXdr: ledgerEntry.toXDR("base64")
  };
}

export function pretty(value: unknown): string {
  return JSON.stringify(value, null, 2);
}
