import { Asset, Keypair, xdr } from "@stellar/stellar-sdk";

const ownerKp = Keypair.fromRawEd25519Seed(Buffer.alloc(32, 1));
const oldSponsorKp = Keypair.fromRawEd25519Seed(Buffer.alloc(32, 2));
const newSponsorKp = Keypair.fromRawEd25519Seed(Buffer.alloc(32, 3));
const issuerKp = Keypair.fromRawEd25519Seed(Buffer.alloc(32, 4));
const signerKp = Keypair.fromRawEd25519Seed(Buffer.alloc(32, 5));

export const NORMAL_OWNER_ACCOUNT = ownerKp.publicKey();
export const NORMAL_OLD_SPONSOR = oldSponsorKp.publicKey();
export const NORMAL_NEW_SPONSOR = newSponsorKp.publicKey();
export const NORMAL_ISSUER = issuerKp.publicKey();
export const NORMAL_SIGNER = signerKp.publicKey();

function makeUnion<T>(ctor: unknown, ...args: unknown[]): T {
  const Ctor = ctor as new (...a: unknown[]) => T;
  return new Ctor(...args);
}

export function buildTrustlineEntryXdr(params: {
  accountKp: Keypair;
  assetCode: string;
  issuerKp: Keypair;
  sponsorKp: Keypair | null;
  ledgerSeq: number;
}): string {
  const ext = params.sponsorKp
    ? makeUnion<xdr.LedgerEntryExt>(
        xdr.LedgerEntryExt,
        1,
        new xdr.LedgerEntryExtensionV1({
          sponsoringId: params.sponsorKp.xdrAccountId(),
          ext: makeUnion<xdr.LedgerEntryExtensionV1Ext>(
            xdr.LedgerEntryExtensionV1Ext,
            0,
          ),
        }),
      )
    : makeUnion<xdr.LedgerEntryExt>(xdr.LedgerEntryExt, 0);

  return new xdr.LedgerEntry({
    lastModifiedLedgerSeq: params.ledgerSeq,
    data: xdr.LedgerEntryData.trustline(
      new xdr.TrustLineEntry({
        accountId: params.accountKp.xdrAccountId(),
        asset: new Asset(
          params.assetCode,
          params.issuerKp.publicKey(),
        ).toTrustLineXDRObject(),
        balance: xdr.Int64.fromString("5000000"),
        limit: xdr.Int64.fromString("1000000000"),
        flags: 1,
        ext: makeUnion<xdr.TrustLineEntryExt>(xdr.TrustLineEntryExt, 0),
      }),
    ),
    ext,
  }).toXDR("base64");
}

export function buildAccountWithSignerEntryXdr(params: {
  accountKp: Keypair;
  accountSponsor: Keypair | null;
  signerKp: Keypair;
  signerSponsor: Keypair | null;
  numSponsored: number;
  numSponsoring: number;
  ledgerSeq: number;
}): string {
  const v2 = new xdr.AccountEntryExtensionV2({
    numSponsored: params.numSponsored,
    numSponsoring: params.numSponsoring,
    signerSponsoringIDs: [
      params.signerSponsor
        ? params.signerSponsor.xdrAccountId()
        : (null as unknown as xdr.SponsorshipDescriptor),
    ],
    ext: makeUnion<xdr.AccountEntryExtensionV2Ext>(
      xdr.AccountEntryExtensionV2Ext,
      0,
    ),
  });

  const accExt = makeUnion<xdr.AccountEntryExt>(
    xdr.AccountEntryExt,
    1,
    new xdr.AccountEntryExtensionV1({
      liabilities: new xdr.Liabilities({
        buying: xdr.Int64.fromString("0"),
        selling: xdr.Int64.fromString("0"),
      }),
      ext: makeUnion<xdr.AccountEntryExtensionV1Ext>(
        xdr.AccountEntryExtensionV1Ext,
        2,
        v2,
      ),
    }),
  );

  const ledgerExt = params.accountSponsor
    ? makeUnion<xdr.LedgerEntryExt>(
        xdr.LedgerEntryExt,
        1,
        new xdr.LedgerEntryExtensionV1({
          sponsoringId: params.accountSponsor.xdrAccountId(),
          ext: makeUnion<xdr.LedgerEntryExtensionV1Ext>(
            xdr.LedgerEntryExtensionV1Ext,
            0,
          ),
        }),
      )
    : makeUnion<xdr.LedgerEntryExt>(xdr.LedgerEntryExt, 0);

  return new xdr.LedgerEntry({
    lastModifiedLedgerSeq: params.ledgerSeq,
    data: xdr.LedgerEntryData.account(
      new xdr.AccountEntry({
        accountId: params.accountKp.xdrAccountId(),
        balance: xdr.Int64.fromString("100000000"),
        seqNum: xdr.Int64.fromString("10"),
        numSubEntries: 2,
        inflationDest: null,
        flags: 0,
        homeDomain: Buffer.from(""),
        thresholds: Buffer.from([1, 1, 1, 1]),
        signers: [
          new xdr.Signer({
            key: xdr.SignerKey.signerKeyTypeEd25519(
              params.signerKp.rawPublicKey(),
            ),
            weight: 1,
          }),
        ],
        ext: accExt,
      }),
    ),
    ext: ledgerExt,
  }).toXDR("base64");
}

export const normalBeforeSnapshot = JSON.stringify(
  {
    ledgerSeq: "5400100",
    entries: [
      buildAccountWithSignerEntryXdr({
        accountKp: ownerKp,
        accountSponsor: null,
        signerKp,
        signerSponsor: null,
        numSponsored: 1,
        numSponsoring: 0,
        ledgerSeq: 5400100,
      }),
      buildTrustlineEntryXdr({
        accountKp: ownerKp,
        assetCode: "USDC",
        issuerKp,
        sponsorKp: oldSponsorKp,
        ledgerSeq: 5400100,
      }),
    ],
  },
  null,
  2,
);

export const normalAfterSnapshot = JSON.stringify(
  {
    ledgerSeq: "5400120",
    entries: [
      buildAccountWithSignerEntryXdr({
        accountKp: ownerKp,
        accountSponsor: null,
        signerKp,
        signerSponsor: newSponsorKp,
        numSponsored: 2,
        numSponsoring: 0,
        ledgerSeq: 5400120,
      }),
      buildTrustlineEntryXdr({
        accountKp: ownerKp,
        assetCode: "USDC",
        issuerKp,
        sponsorKp: newSponsorKp,
        ledgerSeq: 5400120,
      }),
    ],
  },
  null,
  2,
);

export const NORMAL_BASE_RESERVE_XLM = "0.5";
