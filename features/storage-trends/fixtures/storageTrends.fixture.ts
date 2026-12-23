import {
  contractIdFromByte,
  encodeContractData,
  pretty
} from "@/features/storage-trends/fixtures/encode";
import {
  FORMAT_V1,
  TESTNET_PASSPHRASE
} from "@/features/storage-trends/types";

export const sampleContractId = contractIdFromByte(11);

export const sampleCounterSmall = encodeContractData({
  contractId: sampleContractId,
  key: "counter",
  value: "n",
  lastModifiedLedgerSeq: 1000
});

export const sampleCounterLarge = encodeContractData({
  contractId: sampleContractId,
  key: "counter",
  value: "n-resized-value",
  lastModifiedLedgerSeq: 1100
});

export const sampleConfig = encodeContractData({
  contractId: sampleContractId,
  key: "config",
  value: "ab",
  lastModifiedLedgerSeq: 1000
});

export const sampleHits = encodeContractData({
  contractId: sampleContractId,
  key: "hits",
  value: 4,
  lastModifiedLedgerSeq: 1100
});

/**
 * Annotated sample: two complete snapshots.
 *
 * Ledger 1000 holds `counter` and `config`. Ledger 1100 resizes `counter`
 * and newly observes `hits`. Rent is supplied as 3 stroops per encoded byte
 * so the report can show the estimate beside, never inside, the byte totals.
 */
export const sampleDocument = {
  format: FORMAT_V1,
  networkPassphrase: TESTNET_PASSPHRASE,
  contractId: sampleContractId,
  rent: { stroopsPerEncodedByte: "3" },
  snapshots: [
    {
      ledgerSeq: "1000",
      complete: true,
      expectedPageCount: 1,
      pages: [{ index: 0, entries: [sampleCounterSmall, sampleConfig] }]
    },
    {
      ledgerSeq: "1100",
      complete: true,
      expectedPageCount: 1,
      pages: [{ index: 0, entries: [sampleCounterLarge, sampleConfig, sampleHits] }]
    }
  ]
};

export const sampleJson = pretty(sampleDocument);

export const sampleExpected = {
  firstObservedBytes: (
    BigInt(sampleCounterSmall.encodedBytes) + BigInt(sampleConfig.encodedBytes)
  ).toString(),
  secondObservedBytes: (
    BigInt(sampleCounterLarge.encodedBytes) +
    BigInt(sampleConfig.encodedBytes) +
    BigInt(sampleHits.encodedBytes)
  ).toString(),
  counterDelta: (
    BigInt(sampleCounterLarge.encodedBytes) - BigInt(sampleCounterSmall.encodedBytes)
  ).toString()
};

export const storageTrendsFixture = {
  text: sampleJson
};
