import { Keypair } from "@stellar/stellar-sdk";
import { buildAnnotatedSample } from "@/features/metadata-history/fixtures/annotated-sample.fixture";

const seed = (byte: number) => Keypair.fromRawEd25519Seed(Buffer.alloc(32, byte));

export const sampleIssuer = seed(11).publicKey();
export const otherIssuer = seed(12).publicKey();
export const secretSeed = seed(13).secret();

export const annotatedSampleJson = buildAnnotatedSample(sampleIssuer, otherIssuer);

export const metadataHistoryFixture = {
  code: "USDC",
  issuer: sampleIssuer
};
