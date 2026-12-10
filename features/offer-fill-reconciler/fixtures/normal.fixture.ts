import { Keypair } from "@stellar/stellar-sdk";

const sellerKp = Keypair.fromRawEd25519Seed(Buffer.alloc(32, 21));
const issuerKp = Keypair.fromRawEd25519Seed(Buffer.alloc(32, 22));

export const NORMAL_SELLER_ACCOUNT = sellerKp.publicKey();
export const NORMAL_ISSUER = issuerKp.publicKey();
export const NORMAL_OFFER_ID = "987654321098";
export const NORMAL_SELLING_ASSET = `USDC:${issuerKp.publicKey()}`;
export const NORMAL_BUYING_ASSET = "native";

/**
 * Normal edited partial-fill example:
 * - Op 1: creates offer selling 100 USDC for XLM
 * - Trade 1: fills 40 USDC -> 160 XLM
 * - Effect 2: offer_updated edits remaining to 30 USDC (committed target 70 USDC)
 * - Trade 2: fills remaining 30 USDC -> 120 XLM
 * - Effect 3: offer_removed after 70 USDC total filled
 */
export const normalEvidenceBundle = JSON.stringify(
  {
    operations: [
      {
        id: "op-100",
        type: "manage_sell_offer",
        offer_id: NORMAL_OFFER_ID,
        operationOrder: 1,
        amount: "100.0000000",
        selling_asset_type: "credit_alphanum4",
        selling_asset_code: "USDC",
        selling_asset_issuer: NORMAL_ISSUER,
        buying_asset_type: "native",
      },
      {
        id: "op-102",
        type: "manage_sell_offer",
        offer_id: NORMAL_OFFER_ID,
        operationOrder: 3,
        amount: "30.0000000",
        selling_asset_type: "credit_alphanum4",
        selling_asset_code: "USDC",
        selling_asset_issuer: NORMAL_ISSUER,
        buying_asset_type: "native",
      },
    ],
    trades: [
      {
        id: "trade-1",
        offer_id: NORMAL_OFFER_ID,
        operationOrder: 2,
        base_asset_type: "credit_alphanum4",
        base_asset_code: "USDC",
        base_asset_issuer: NORMAL_ISSUER,
        counter_asset_type: "native",
        base_amount: "40.0000000",
        counter_amount: "160.0000000",
      },
      {
        id: "trade-2",
        offer_id: NORMAL_OFFER_ID,
        operationOrder: 4,
        base_asset_type: "credit_alphanum4",
        base_asset_code: "USDC",
        base_asset_issuer: NORMAL_ISSUER,
        counter_asset_type: "native",
        base_amount: "30.0000000",
        counter_amount: "120.0000000",
      },
    ],
    effects: [
      {
        id: "eff-1",
        type: "offer_removed",
        offer_id: NORMAL_OFFER_ID,
        operationOrder: 5,
      },
    ],
  },
  null,
  2,
);
