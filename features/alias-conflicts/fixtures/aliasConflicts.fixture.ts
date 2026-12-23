import { Keypair, StrKey } from "@stellar/stellar-sdk";
import { Buffer } from "buffer";

const address = (byte: number) => Keypair.fromRawEd25519Seed(Buffer.alloc(32, byte)).publicKey();
export const firstAddress = address(1);
export const secondAddress = address(2);
const muxed = (id: bigint) => {
  const bytes = Buffer.alloc(40);
  bytes.set(StrKey.decodeEd25519PublicKey(firstAddress));
  bytes.writeBigUInt64BE(id, 32);
  return StrKey.encodeMed25519PublicKey(bytes);
};
export const sampleFirst = JSON.stringify({ network: "testnet", contacts: [
  { alias: "Treasury", address: firstAddress },
  { alias: "Ops", address: firstAddress, muxedId: "2" },
  { alias: "Savings", address: secondAddress }
] }, null, 2);
export const sampleSecond = JSON.stringify({ network: "testnet", contacts: [
  { alias: "treasury", address: secondAddress },
  { alias: "Operations", address: muxed(2n) },
  { alias: "Vault", address: secondAddress }
] }, null, 2);
