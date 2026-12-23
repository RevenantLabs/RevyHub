import { Asset, Keypair, getLiquidityPoolId } from "@stellar/stellar-sdk";

const seed = (byte: number) => Keypair.fromRawEd25519Seed(Buffer.alloc(32, byte));

export const sampleIssuer = seed(11).publicKey();
export const sampleAssetB = `USDC:${sampleIssuer}`;
export const samplePoolId = getLiquidityPoolId("constant_product", {
  assetA: Asset.native(),
  assetB: new Asset("USDC", sampleIssuer),
  fee: 30
}).toString("hex");

export const annotatedSample = {
  network: "testnet",
  deposit: {
    liquidityPoolId: samplePoolId,
    maxAmountA: "10.0000000",
    maxAmountB: "20.0000000",
    minPrice: { n: 1, d: 4 },
    maxPrice: { n: 3, d: 4 }
  },
  pool: {
    id: samplePoolId,
    feeBp: 30,
    totalShares: "141.4213562",
    reserves: [
      { asset: "native", amount: "100.0000000" },
      { asset: sampleAssetB, amount: "200.0000000" }
    ]
  }
} as const;

export const annotatedSampleJson = JSON.stringify(annotatedSample, null, 2);

export const expectedSample = {
  observed: "1/2",
  minPrice: "1/4",
  maxPrice: "3/4",
  withinRange: true,
  distanceToMin: "1/4",
  distanceToMax: "-1/4",
  distanceToMaxAbsolute: "1/4"
} as const;

export const sampleAnnotation = [
  "network is preserved as supplied public metadata.",
  "deposit.liquidityPoolId and pool.id are the same constant-product hash.",
  "reserves are native then USDC, which is protocol order.",
  "reserveA/reserveB = 100/200 = 1/2, inside the inclusive range 1/4 to 3/4.",
  "Distance from 1/2 to 1/4 is 1/4; distance from 1/2 to 3/4 is also 1/4.",
  "maxAmountA and maxAmountB are shown but unused for share prediction."
] as const;
