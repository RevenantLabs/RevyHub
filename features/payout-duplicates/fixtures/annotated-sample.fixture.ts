import { Keypair, StrKey } from "@stellar/stellar-sdk";

const seed = (byte: number) => Keypair.fromRawEd25519Seed(Buffer.alloc(32, byte));

function muxedAddress(account: string, id: bigint): string {
  const payload = Buffer.alloc(8);
  payload.writeBigUInt64BE(id);
  return StrKey.encodeMed25519PublicKey(
    Buffer.concat([StrKey.decodeEd25519PublicKey(account), payload])
  );
}

export const sampleAlice = seed(21).publicKey();
export const sampleBob = seed(22).publicKey();
export const sampleIssuer = seed(23).publicKey();
export const sampleMuxedOne = muxedAddress(sampleAlice, 1n);
export const sampleMuxedTwo = muxedAddress(sampleAlice, 2n);

export const annotatedSample = {
  network: "testnet",
  earlier: {
    id: "payroll-week-1",
    rows: [
      {
        row: 1,
        reference: "INV-100",
        destination: sampleAlice,
        amount: "10.5",
        assetCode: "XLM",
        memoType: "none"
      },
      {
        row: 2,
        reference: "INV-200",
        destination: sampleMuxedOne,
        amount: "4.0000000",
        assetCode: "XLM",
        memoType: "MEMO_NONE"
      },
      {
        row: 3,
        reference: "INV-300",
        destination: sampleBob,
        amount: "8",
        assetCode: "USDC",
        issuer: sampleIssuer,
        memoType: "id"
      }
    ]
  },
  next: {
    id: "payroll-week-2",
    rows: [
      {
        row: 1,
        reference: "INV-100",
        destination: sampleAlice,
        amount: "10.5000000",
        assetCode: "native",
        memoType: "none"
      },
      {
        row: 2,
        reference: "INV-101",
        destination: sampleAlice,
        amount: "10.5",
        assetCode: "XLM",
        memoType: "none"
      },
      {
        row: 3,
        reference: "INV-200",
        destination: sampleMuxedTwo,
        amount: "4",
        assetCode: "XLM",
        memoType: "none"
      },
      {
        row: 4,
        reference: "INV-300",
        destination: sampleBob,
        amount: "9",
        assetCode: "USDC",
        issuer: sampleIssuer,
        memoType: "id"
      }
    ]
  }
} as const;

export const annotatedSampleJson = JSON.stringify(annotatedSample, null, 2);

export const expectedSample = {
  exactMatches: 1,
  intentionalRepeats: 1,
  referenceConflicts: 2,
  retainedRows: 7
} as const;

export const sampleAnnotation = [
  "Amount 10.5 and 10.5000000 fingerprint as the same native payout to Alice.",
  "Next row 1 pairs one to one with earlier row 1 as an exact match.",
  "Next row 2 repeats Alice's 10.5 payout after the earlier row was already paired, so it is an intentional repeat.",
  "Muxed IDs 1 and 2 share a base account but stay distinct destinations.",
  "INV-200 is reused with a different muxed destination, which is a reference conflict.",
  "INV-300 is reused with amount 8 versus 9, which is a reference conflict.",
  "All seven rows stay in the review. Nothing is deleted."
] as const;
