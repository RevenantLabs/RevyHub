import {
  Asset,
  Keypair,
  Networks,
  Operation,
  TransactionBuilder,
} from "@stellar/stellar-sdk";
import {
  buildExtendTtlBundle,
  keyContractCode,
  keyContractData,
} from "@/features/ttl-extension-cost-comparator/fixtures/normal.fixture";

const sourceKp = Keypair.fromRawEd25519Seed(Buffer.alloc(32, 74));

export const syntheticSecretSeed = Keypair.fromRawEd25519Seed(
  Buffer.alloc(32, 75),
).secret();

/**
 * Boundary case:
 * - baseline uses huge integer fee ("90071992547409931") and omits memBytes
 * - candidate adds an extra contractCode key AND fails simulation with host error
 */
export const boundaryBaselineBundle = buildExtendTtlBundle({
  extendTo: 75_000,
  readOnlyKeys: [keyContractData],
  cpuInsns: 200_000,
  readBytes: 2048,
  writeBytes: 0,
  resourceFee: "90071992547409931",
});

export const boundaryCandidateFailedBundle = buildExtendTtlBundle({
  extendTo: 75_000,
  readOnlyKeys: [keyContractData, keyContractCode],
  cpuInsns: 0,
  readBytes: 0,
  writeBytes: 0,
  resourceFee: "90071992547419931",
  memBytes: "8192",
  error: "HostError: Budget exceeded during TTL extension simulation",
});

export const nonExtendTtlBundle = JSON.stringify({
  envelopeXdr: new TransactionBuilder(
    {
      accountId: () => sourceKp.publicKey(),
      sequenceNumber: () => "1",
      incrementSequenceNumber: () => {},
    },
    { fee: "100", networkPassphrase: Networks.TESTNET },
  )
    .addOperation(
      Operation.payment({
        destination: sourceKp.publicKey(),
        asset: Asset.native(),
        amount: "1",
      }),
    )
    .setTimeout(30)
    .build()
    .toXDR(),
  simulation: {},
});
