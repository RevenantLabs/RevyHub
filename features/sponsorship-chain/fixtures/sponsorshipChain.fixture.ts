import { Keypair } from "@stellar/stellar-sdk";
const address = (byte: number) => Keypair.fromRawEd25519Seed(Buffer.alloc(32, byte)).publicKey();
export const sponsor = address(1);
export const sponsored = address(2);
export const third = address(3);
export const sampleObject = {
  network: "testnet",
  transactionSource: sponsor,
  operations: [
    { type: "beginSponsoringFutureReserves", sponsoredId: sponsored },
    { type: "createAccount", destination: sponsored, startingBalance: "1.0000000" },
    { type: "endSponsoringFutureReserves", source: sponsored }
  ]
};
export const sampleJson = JSON.stringify(sampleObject, null, 2);
