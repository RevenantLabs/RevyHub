import { Keypair } from "@stellar/stellar-sdk";

/**
 * Deterministic accounts derived from fixed seeds.
 *
 * Hand-written Stellar addresses have the wrong checksum, so every fixture
 * address is produced here rather than typed out.
 */
const seed = (byte: number) => Keypair.fromRawEd25519Seed(Buffer.alloc(32, byte));

export const alice = seed(1).publicKey();
export const bob = seed(2).publicKey();
export const carol = seed(3).publicKey();
export const dave = seed(4).publicKey();
export const erin = seed(5).publicKey();
export const issuer = seed(10).publicKey();
export const otherIssuer = seed(11).publicKey();

/** Never passed to anything that renders or stores a value. */
export const secretSeed = seed(6).secret();

export const assetCode = "CREDIT";
