import { annotatedSample, sampleAlice, sampleBob } from "@/features/payout-duplicates/fixtures/annotated-sample.fixture";
import { Keypair } from "@stellar/stellar-sdk";

const seed = (byte: number) => Keypair.fromRawEd25519Seed(Buffer.alloc(32, byte));

export const secretSeed = seed(24).secret();

export const reversedAmountJson = JSON.stringify(
  {
    network: "testnet",
    earlier: {
      id: "earlier",
      rows: [{ row: 1, destination: sampleAlice, amount: "1.12345678", assetCode: "XLM" }]
    },
    next: {
      id: "next",
      rows: [{ row: 1, destination: sampleBob, amount: "1", assetCode: "XLM" }]
    }
  },
  null,
  2
);

export const malformedJson = "{ earlier: ";

export const emptyBatchesJson = JSON.stringify({
  network: "testnet",
  earlier: { id: "earlier", rows: [] },
  next: { id: "next", rows: [] }
});

export const incompleteNextJson = JSON.stringify({
  network: "testnet",
  earlier: annotatedSample.earlier,
  next: { id: "next", rows: [] }
});

export const secretDocumentJson = JSON.stringify({
  network: "testnet",
  earlier: {
    id: "earlier",
    rows: [{ row: 1, destination: secretSeed, amount: "1", assetCode: "XLM" }]
  },
  next: {
    id: "next",
    rows: [{ row: 1, destination: sampleBob, amount: "1", assetCode: "XLM" }]
  }
});

export const identicalRepeatEarlier = {
  network: "testnet",
  earlier: {
    id: "earlier",
    rows: [{ row: 1, reference: "R1", destination: sampleAlice, amount: "3", assetCode: "XLM" }]
  },
  next: {
    id: "next",
    rows: [
      { row: 1, reference: "R2", destination: sampleAlice, amount: "3", assetCode: "XLM" },
      { row: 2, reference: "R3", destination: sampleAlice, amount: "3", assetCode: "XLM" }
    ]
  }
};

export const identicalRepeatJson = JSON.stringify(identicalRepeatEarlier, null, 2);
