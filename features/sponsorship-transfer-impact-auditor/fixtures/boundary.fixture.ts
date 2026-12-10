import { Asset, Keypair, xdr } from "@stellar/stellar-sdk";
import {
  buildAccountWithSignerEntryXdr,
  buildTrustlineEntryXdr,
} from "@/features/sponsorship-transfer-impact-auditor/fixtures/normal.fixture";

const ownerKp = Keypair.fromRawEd25519Seed(Buffer.alloc(32, 11));
const sponsorKp = Keypair.fromRawEd25519Seed(Buffer.alloc(32, 12));
const issuerKp = Keypair.fromRawEd25519Seed(Buffer.alloc(32, 13));
const signerKp = Keypair.fromRawEd25519Seed(Buffer.alloc(32, 14));

export const BOUNDARY_OWNER_ACCOUNT = ownerKp.publicKey();
export const BOUNDARY_SPONSOR_ACCOUNT = sponsorKp.publicKey();
export const syntheticSecretSeed = Keypair.fromRawEd25519Seed(
  Buffer.alloc(32, 99),
).secret();

/**
 * Boundary snapshot pair featuring:
 * - removed trustline entry absent from after snapshot
 * - AccountEntryExtensionV2 numSponsored counter disagreement (claims 5 while 1 unit observed)
 */
export const boundaryBeforeSnapshot = JSON.stringify(
  {
    ledgerSeq: "5400500",
    entries: [
      buildAccountWithSignerEntryXdr({
        accountKp: ownerKp,
        accountSponsor: null,
        signerKp,
        signerSponsor: sponsorKp,
        numSponsored: 5,
        numSponsoring: 0,
        ledgerSeq: 5400500,
      }),
      buildTrustlineEntryXdr({
        accountKp: ownerKp,
        assetCode: "EURC",
        issuerKp,
        sponsorKp,
        ledgerSeq: 5400500,
      }),
    ],
  },
  null,
  2,
);

export const boundaryAfterSnapshot = JSON.stringify(
  {
    ledgerSeq: "5400510",
    entries: [
      buildAccountWithSignerEntryXdr({
        accountKp: ownerKp,
        accountSponsor: null,
        signerKp,
        signerSponsor: null,
        numSponsored: 0,
        numSponsoring: 0,
        ledgerSeq: 5400510,
      }),
    ],
  },
  null,
  2,
);

const TrustLineExtCtor = xdr.TrustLineEntryExt as unknown as new (
  v: 0,
) => xdr.TrustLineEntryExt;

/** Bare LedgerEntryData XDR missing LedgerEntryExtensionV1 sponsorship envelope. */
export const ledgerEntryDataOnlyBase64 = xdr.LedgerEntryData.trustline(
  new xdr.TrustLineEntry({
    accountId: ownerKp.xdrAccountId(),
    asset: new Asset("XLMX", issuerKp.publicKey()).toTrustLineXDRObject(),
    balance: xdr.Int64.fromString("100"),
    limit: xdr.Int64.fromString("1000"),
    flags: 1,
    ext: new TrustLineExtCtor(0),
  }),
).toXDR("base64");

export const invalidBase64 = "%%%not-valid-base64%%%";
