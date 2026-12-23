import { Keypair } from "@stellar/stellar-sdk";
import { Buffer } from "buffer";
import {
  contractIdFromByte,
  encodeContractData,
  encodeTtlKey,
  pretty
} from "@/features/storage-trends/fixtures/encode";
import {
  sampleConfig,
  sampleContractId,
  sampleCounterSmall
} from "@/features/storage-trends/fixtures/storageTrends.fixture";
import { FORMAT_V1, TESTNET_PASSPHRASE } from "@/features/storage-trends/types";

const seed = (byte: number) => Keypair.fromRawEd25519Seed(Buffer.alloc(32, byte));
export const secretSeed = seed(9).secret();

export const otherContractId = contractIdFromByte(12);

export const resizedOnlyDocument = {
  format: FORMAT_V1,
  networkPassphrase: TESTNET_PASSPHRASE,
  contractId: sampleContractId,
  snapshots: [
    {
      ledgerSeq: "2000",
      complete: true,
      expectedPageCount: 1,
      pages: [{ index: 0, entries: [sampleCounterSmall] }]
    },
    {
      ledgerSeq: "2001",
      complete: true,
      expectedPageCount: 1,
      pages: [
        {
          index: 0,
          entries: [
            encodeContractData({
              contractId: sampleContractId,
              key: "counter",
              value: "resized-counter-value",
              lastModifiedLedgerSeq: 2001
            })
          ]
        }
      ]
    }
  ]
};

export const newlyObservedDocument = {
  format: FORMAT_V1,
  contractId: sampleContractId,
  snapshots: [
    {
      ledgerSeq: "3000",
      complete: true,
      expectedPageCount: 1,
      pages: [{ index: 0, entries: [sampleConfig] }]
    },
    {
      ledgerSeq: "3001",
      complete: true,
      expectedPageCount: 1,
      pages: [
        {
          index: 0,
          entries: [
            sampleConfig,
            encodeContractData({
              contractId: sampleContractId,
              key: "fresh",
              value: "new",
              lastModifiedLedgerSeq: 3001
            })
          ]
        }
      ]
    }
  ]
};

export const missingPageDocument = {
  format: FORMAT_V1,
  contractId: sampleContractId,
  snapshots: [
    {
      ledgerSeq: "4000",
      complete: true,
      expectedPageCount: 2,
      pages: [
        { index: 0, entries: [sampleCounterSmall] },
        { index: 1, entries: [sampleConfig] }
      ]
    },
    {
      ledgerSeq: "4001",
      complete: false,
      expectedPageCount: 2,
      pages: [
        { index: 0, entries: [sampleCounterSmall] },
        { index: 1, missing: true }
      ]
    }
  ]
};

export const completeRemovalDocument = {
  format: FORMAT_V1,
  contractId: sampleContractId,
  snapshots: [
    {
      ledgerSeq: "5000",
      complete: true,
      expectedPageCount: 1,
      pages: [{ index: 0, entries: [sampleCounterSmall, sampleConfig] }]
    },
    {
      ledgerSeq: "5001",
      complete: true,
      expectedPageCount: 1,
      pages: [{ index: 0, entries: [sampleCounterSmall] }]
    }
  ]
};

export const emptyResultDocument = {
  format: FORMAT_V1,
  contractId: sampleContractId,
  snapshots: [
    {
      ledgerSeq: "6000",
      complete: true,
      expectedPageCount: 1,
      pages: [{ index: 0, entries: [] }]
    }
  ]
};

export const ttlExclusionDocument = {
  format: FORMAT_V1,
  snapshots: [
    {
      ledgerSeq: "7000",
      complete: true,
      expectedPageCount: 1,
      pages: [{ index: 0, entries: [sampleCounterSmall, encodeTtlKey()] }]
    }
  ]
};

export const lengthMismatchDocument = {
  format: FORMAT_V1,
  snapshots: [
    {
      ledgerSeq: "8000",
      complete: true,
      expectedPageCount: 1,
      pages: [
        {
          index: 0,
          entries: [{ ...sampleCounterSmall, encodedBytes: "1" }]
        }
      ]
    }
  ]
};

export const identityMismatchDocument = {
  format: FORMAT_V1,
  snapshots: [
    {
      ledgerSeq: "8100",
      complete: true,
      expectedPageCount: 1,
      pages: [
        {
          index: 0,
          entries: [
            {
              ledgerKeyXdr: sampleCounterSmall.ledgerKeyXdr,
              ledgerEntryXdr: encodeContractData({
                contractId: otherContractId,
                key: "counter",
                value: 1,
                lastModifiedLedgerSeq: 8100
              }).ledgerEntryXdr,
              encodedBytes: sampleCounterSmall.encodedBytes
            }
          ]
        }
      ]
    }
  ]
};

export const lastModifiedAheadDocument = {
  format: FORMAT_V1,
  snapshots: [
    {
      ledgerSeq: "10",
      complete: true,
      expectedPageCount: 1,
      pages: [
        {
          index: 0,
          entries: [
            encodeContractData({
              contractId: sampleContractId,
              key: "counter",
              value: 1,
              lastModifiedLedgerSeq: 99
            })
          ]
        }
      ]
    }
  ]
};

export const resizedJson = pretty(resizedOnlyDocument);
export const newlyObservedJson = pretty(newlyObservedDocument);
export const missingPageJson = pretty(missingPageDocument);
export const completeRemovalJson = pretty(completeRemovalDocument);
export const emptyResultJson = pretty(emptyResultDocument);
export const ttlExclusionJson = pretty(ttlExclusionDocument);
export const lengthMismatchJson = pretty(lengthMismatchDocument);
export const identityMismatchJson = pretty(identityMismatchDocument);
export const lastModifiedAheadJson = pretty(lastModifiedAheadDocument);

export const secretEmbeddedJson = pretty({
  format: FORMAT_V1,
  note: secretSeed,
  snapshots: emptyResultDocument.snapshots
});

export const invalidJsonText = "{ not json";
export const oversizedText = `{${"a".repeat(524_289)}}`;
