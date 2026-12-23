import { Keypair } from "@stellar/stellar-sdk";
import { DEFAULT_HOP_LIMIT } from "@/features/conversion-graph/lib/limits";
import type { ConversionGraphForm } from "@/features/conversion-graph/types";

const seed = (byte: number) => Keypair.fromRawEd25519Seed(Buffer.alloc(32, byte));

/** USDC issuer used by the annotated sample. */
export const usdcIssuerA = seed(1).publicKey();
/** Second USDC issuer: same code, distinct asset. */
export const usdcIssuerB = seed(2).publicKey();
export const eurcIssuer = seed(3).publicKey();
export const btcIssuer = seed(4).publicKey();
export const goldIssuer = seed(5).publicKey();
/** Present only so rejection tests can paste a seed. Never render this. */
export const secretSeed = seed(6).secret();

export const usdcAKey = `USDC:${usdcIssuerA}`;
export const usdcBKey = `USDC:${usdcIssuerB}`;
export const eurcKey = `EURC:${eurcIssuer}`;
export const btcKey = `BTC:${btcIssuer}`;
export const goldKey = `GOLD:${goldIssuer}`;

export const sampleSnapshot = {
  network: "testnet",
  snapshotId: "sample-conversion-graph",
  capturedAt: "2026-12-01T12:00:00Z",
  ledger: "1000",
  orderBooks: [
    {
      id: "ob-xlm-usdc-a",
      selling: "native",
      buying: { code: "USDC", issuer: usdcIssuerA },
      snapshotId: "snap-ob-xlm-usdc-a",
      capturedAt: "2026-12-01T12:00:00Z",
      ledger: "1000"
    },
    {
      id: "ob-xlm-usdc-b",
      selling: "native",
      buying: { code: "USDC", issuer: usdcIssuerA },
      snapshotId: "snap-ob-xlm-usdc-b",
      capturedAt: "2026-12-01T12:00:01Z",
      ledger: "1000"
    },
    {
      id: "ob-usdc-a-xlm",
      selling: { code: "USDC", issuer: usdcIssuerA },
      buying: { type: "native" },
      snapshotId: "snap-ob-usdc-a-xlm",
      ledger: "1000"
    },
    {
      id: "ob-eurc-xlm",
      selling: `EURC:${eurcIssuer}`,
      buying: "XLM",
      snapshotId: "snap-ob-eurc-xlm",
      ledger: "1000"
    },
    {
      id: "ob-xlm-usdc-b-issuer",
      selling: "native",
      buying: { asset_type: "credit_alphanum4", asset_code: "USDC", asset_issuer: usdcIssuerB },
      snapshotId: "snap-ob-xlm-usdc-b-issuer",
      ledger: "1000"
    },
    {
      id: "ob-usdc-b-xlm",
      selling: { code: "USDC", issuer: usdcIssuerB },
      buying: "native",
      snapshotId: "snap-ob-usdc-b-xlm",
      ledger: "1000"
    }
  ],
  pools: [
    {
      id: "pool-usdc-a-eurc",
      assetA: { code: "USDC", issuer: usdcIssuerA },
      assetB: { code: "EURC", issuer: eurcIssuer },
      snapshotId: "snap-pool-usdc-a-eurc",
      ledger: "1000"
    },
    {
      id: "pool-btc-gold",
      assetA: { code: "BTC", issuer: btcIssuer },
      assetB: { code: "GOLD", issuer: goldIssuer },
      snapshotId: "snap-pool-btc-gold",
      ledger: "1000"
    }
  ]
} as const;

export const sampleJson = JSON.stringify(sampleSnapshot, null, 2);

export const sampleForm: ConversionGraphForm = {
  snapshot: sampleJson,
  hopLimit: DEFAULT_HOP_LIMIT,
  source: "native",
  destination: eurcKey
};

export const expectedSampleRouteIds = [
  "native>ob-xlm-usdc-a>USDC:" + usdcIssuerA + ">pool-usdc-a-eurc>" + eurcKey,
  "native>ob-xlm-usdc-b>USDC:" + usdcIssuerA + ">pool-usdc-a-eurc>" + eurcKey
] as const;

export const replacementForm: ConversionGraphForm = {
  snapshot: JSON.stringify(
    {
      network: "testnet",
      snapshotId: "replacement-snapshot",
      capturedAt: "2026-12-02T00:00:00Z",
      ledger: "1001",
      orderBooks: [
        {
          id: "ob-only-usdc-b",
          selling: "native",
          buying: { code: "USDC", issuer: usdcIssuerB },
          snapshotId: "snap-replacement",
          ledger: "1001"
        }
      ],
      pools: []
    },
    null,
    2
  ),
  hopLimit: "2",
  source: "native",
  destination: usdcBKey
};

export const invalidJson = "{ not json";

export const malformedVenueJson = JSON.stringify({
  network: "testnet",
  snapshotId: "bad-venue",
  orderBooks: [
    {
      id: "ob-bad",
      selling: "native",
      buying: { code: "USDC", issuer: "GINVALID" }
    }
  ],
  pools: []
});

export const emptyBookSnapshot = {
  network: "testnet",
  snapshotId: "empty-book",
  orderBooks: [
    {
      id: "ob-empty",
      selling: "native",
      buying: { code: "USDC", issuer: usdcIssuerA },
      bids: [],
      asks: [],
      snapshotId: "snap-empty"
    }
  ],
  pools: []
};

export const cycleOnlySnapshot = {
  network: "testnet",
  snapshotId: "cycle-only",
  orderBooks: [
    { id: "ob-a-b", selling: "native", buying: { code: "USDC", issuer: usdcIssuerA }, snapshotId: "c1" },
    {
      id: "ob-b-c",
      selling: { code: "USDC", issuer: usdcIssuerA },
      buying: { code: "EURC", issuer: eurcIssuer },
      snapshotId: "c2"
    },
    { id: "ob-c-a", selling: { code: "EURC", issuer: eurcIssuer }, buying: "native", snapshotId: "c3" }
  ],
  pools: []
};
