import {
  Account,
  Asset,
  Keypair,
  Memo,
  Networks,
  Operation,
  TransactionBuilder
} from "@stellar/stellar-sdk";

function rawSeed(byte: number): Buffer {
  return Buffer.alloc(32, byte);
}

const seed = (byte: number) => Keypair.fromRawEd25519Seed(rawSeed(byte));

export const sponsorAccount = seed(31).publicKey();
export const innerSourceAccount = seed(32).publicKey();
export const classicAccount = seed(33).publicKey();
export const secondAccount = seed(34).publicKey();
export const secretSeed = seed(31).secret();

const TIMEBOUNDS = { minTime: 1_700_000_000, maxTime: 1_900_000_000 };

function classicTx(account: Keypair, sequence: string, memo: string) {
  const tx = new TransactionBuilder(new Account(account.publicKey(), sequence), {
    fee: "10000",
    networkPassphrase: Networks.TESTNET,
    timebounds: TIMEBOUNDS
  })
    .addOperation(
      Operation.payment({
        destination: secondAccount,
        asset: Asset.native(),
        amount: "1"
      })
    )
    .addMemo(Memo.text(memo))
    .build();
  tx.sign(account);
  return tx;
}

const classicSuccessTx = classicTx(seed(33), "1", "classic-ok");
const failedTx = classicTx(seed(33), "2", "classic-fail");
const nextDayTx = classicTx(seed(33), "3", "classic-next");

const innerTx = new TransactionBuilder(new Account(innerSourceAccount, "1"), {
  fee: "100",
  networkPassphrase: Networks.TESTNET,
  timebounds: TIMEBOUNDS
})
  .addOperation(
    Operation.payment({
      destination: secondAccount,
      asset: Asset.native(),
      amount: "2"
    })
  )
  .addMemo(Memo.text("inner"))
  .build();
innerTx.sign(seed(32));

const feeBumpTx = TransactionBuilder.buildFeeBumpTransaction(
  seed(31),
  "2000",
  innerTx,
  Networks.TESTNET
);
feeBumpTx.sign(seed(31));

export const classicSuccessHash = classicSuccessTx.hash().toString("hex");
export const failedHash = failedTx.hash().toString("hex");
export const nextDayHash = nextDayTx.hash().toString("hex");
export const innerHash = innerTx.hash().toString("hex");
export const outerHash = feeBumpTx.hash().toString("hex");

export const classicSuccessRecord = {
  hash: classicSuccessHash,
  source_account: classicAccount,
  fee_account: classicAccount,
  fee_charged: "200",
  max_fee: "10000",
  successful: true,
  created_at: "2026-04-01T10:00:00Z",
  network: "testnet"
};

export const feeBumpOuterRecord = {
  hash: outerHash,
  source_account: innerSourceAccount,
  fee_account: sponsorAccount,
  fee_charged: "400",
  max_fee: "2000",
  successful: true,
  created_at: "2026-04-01T11:00:00Z",
  inner_transaction: {
    hash: innerHash,
    source_account: innerSourceAccount,
    fee_charged: "100",
    max_fee: "100"
  },
  network: "testnet"
};

export const failedClassicRecord = {
  hash: failedHash,
  source_account: classicAccount,
  fee_account: classicAccount,
  fee_charged: "150",
  successful: false,
  created_at: "2026-04-01T12:00:00Z",
  network: "testnet"
};

export const nextDayRecord = {
  hash: nextDayHash,
  source_account: classicAccount,
  fee_charged: "100",
  successful: true,
  created_at: "2026-04-02T00:30:00Z",
  network: "testnet"
};

export const duplicateClassicRecord = { ...classicSuccessRecord };

export const feeBumpInnerRecord = {
  hash: innerHash,
  source_account: innerSourceAccount,
  fee_account: sponsorAccount,
  fee_charged: "400",
  successful: true,
  created_at: "2026-04-01T11:00:00Z",
  inner_transaction: {
    hash: innerHash,
    source_account: innerSourceAccount,
    fee_charged: "100"
  },
  fee_bump_transaction: {
    hash: outerHash
  },
  network: "testnet"
};

/** Distinct inner source and outer fee payer, used by the resolution tests. */
export const distinctSourcesBatch = [feeBumpOuterRecord, feeBumpInnerRecord];

export const missingFeeChargedRecord = {
  hash: classicSuccessHash,
  source_account: classicAccount,
  successful: true,
  created_at: "2026-04-01T10:00:00Z"
};

export const sampleRecords = [
  classicSuccessRecord,
  feeBumpOuterRecord,
  failedClassicRecord,
  nextDayRecord,
  duplicateClassicRecord,
  feeBumpInnerRecord
];

export const sampleJson = JSON.stringify(sampleRecords, null, 2);

export const emptyJson = "[]";

export const missingFeeJson = JSON.stringify([missingFeeChargedRecord], null, 2);

export const invalidHashJson = JSON.stringify(
  [{ ...classicSuccessRecord, hash: "not-a-hash" }],
  null,
  2
);

export const secretAccountJson = JSON.stringify(
  [{ ...classicSuccessRecord, source_account: secretSeed }],
  null,
  2
);

export const largeFeeRecord = {
  ...classicSuccessRecord,
  fee_charged: "9007199254740993"
};

export const offsetDayRecord = {
  ...classicSuccessRecord,
  created_at: "2026-04-02T00:30:00+03:00"
};

export const horizonCollectionJson = JSON.stringify({
  _embedded: { records: [classicSuccessRecord] }
});
