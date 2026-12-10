import { Keypair } from "@stellar/stellar-sdk";
import {
  NORMAL_BUYING_ASSET,
  NORMAL_ISSUER,
  NORMAL_OFFER_ID,
  NORMAL_SELLING_ASSET,
} from "@/features/offer-fill-reconciler/fixtures/normal.fixture";

const otherIssuerKp = Keypair.fromRawEd25519Seed(Buffer.alloc(32, 23));

export const BOUNDARY_OFFER_ID = NORMAL_OFFER_ID;
export const BOUNDARY_SELLING_ASSET = NORMAL_SELLING_ASSET;
export const BOUNDARY_BUYING_ASSET = NORMAL_BUYING_ASSET;
export const syntheticSecretSeed = Keypair.fromRawEd25519Seed(
  Buffer.alloc(32, 88),
).secret();

/** Cancellation with zero fills, duplicate trade record omitted, and contradictory asset row. */
export const boundaryCancelBundle = JSON.stringify(
  {
    operations: [
      {
        id: "op-200",
        type: "manage_sell_offer",
        offer_id: BOUNDARY_OFFER_ID,
        operationOrder: 1,
        amount: "50.0000000",
        selling_asset_type: "credit_alphanum4",
        selling_asset_code: "USDC",
        selling_asset_issuer: NORMAL_ISSUER,
        buying_asset_type: "native",
      },
      {
        id: "op-201",
        type: "manage_sell_offer",
        offer_id: BOUNDARY_OFFER_ID,
        operationOrder: 2,
        amount: "0",
      },
    ],
    effects: [
      {
        id: "eff-201",
        type: "offer_removed",
        offer_id: BOUNDARY_OFFER_ID,
        operationOrder: 2,
      },
      {
        id: "eff-201",
        type: "offer_removed",
        offer_id: BOUNDARY_OFFER_ID,
        operationOrder: 2,
      },
    ],
    trades: [
      {
        id: "trade-wrong-issuer",
        offer_id: BOUNDARY_OFFER_ID,
        operationOrder: 3,
        base_asset_type: "credit_alphanum4",
        base_asset_code: "USDC",
        base_asset_issuer: otherIssuerKp.publicKey(),
        counter_asset_type: "native",
        base_amount: "10.0000000",
        counter_amount: "40.0000000",
      },
    ],
  },
  null,
  2,
);

/** Removal without fill or cancel op proves incomplete history rather than full fill. */
export const removalWithoutFillsBundle = JSON.stringify({
  operations: [],
  effects: [
    {
      id: "eff-orphan",
      type: "offer_removed",
      offer_id: BOUNDARY_OFFER_ID,
      operationOrder: 1,
    },
  ],
  trades: [],
});
