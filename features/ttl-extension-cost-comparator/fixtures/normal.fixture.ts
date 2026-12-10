import {
  Keypair,
  Networks,
  Operation,
  SorobanDataBuilder,
  TransactionBuilder,
  xdr,
} from "@stellar/stellar-sdk";

const sourceKp = Keypair.fromRawEd25519Seed(Buffer.alloc(32, 71));
export const contractKeyBytes = Buffer.alloc(32, 72);
export const secondaryCodeBytes = Buffer.alloc(32, 73);

export const keyContractData = xdr.LedgerKey.contractData(
  new xdr.LedgerKeyContractData({
    contract: xdr.ScAddress.scAddressTypeContract(contractKeyBytes),
    key: xdr.ScVal.scvSymbol("state"),
    durability: xdr.ContractDataDurability.persistent(),
  }),
);

export const keyContractCode = xdr.LedgerKey.contractCode(
  new xdr.LedgerKeyContractCode({ hash: secondaryCodeBytes }),
);

export function buildExtendTtlBundle(params: {
  extendTo: number;
  readOnlyKeys: xdr.LedgerKey[];
  cpuInsns: number;
  readBytes: number;
  writeBytes: number;
  resourceFee: string;
  memBytes?: string;
  error?: string;
}): string {
  const sorobanData = new SorobanDataBuilder()
    .setResources(params.cpuInsns, params.readBytes, params.writeBytes)
    .setResourceFee(params.resourceFee)
    .setReadOnly(params.readOnlyKeys)
    .build();

  const tx = new TransactionBuilder(
    {
      accountId: () => sourceKp.publicKey(),
      sequenceNumber: () => "100",
      incrementSequenceNumber: () => {},
    },
    { fee: "1000", networkPassphrase: Networks.TESTNET },
  )
    .addOperation(Operation.extendFootprintTtl({ extendTo: params.extendTo }))
    .setTimeout(30)
    .setSorobanData(sorobanData)
    .build();

  return JSON.stringify(
    {
      envelopeXdr: tx.toXDR(),
      simulation: {
        minResourceFee: params.resourceFee,
        cost: {
          cpuInsns: String(params.cpuInsns),
          ...(params.memBytes !== undefined ? { memBytes: params.memBytes } : {}),
        },
        transactionData: sorobanData.toXDR("base64"),
        ...(params.error ? { error: params.error } : {}),
      },
    },
    null,
    2,
  );
}

export const normalBaselineBundle = buildExtendTtlBundle({
  extendTo: 50_000,
  readOnlyKeys: [keyContractData],
  cpuInsns: 120_000,
  readBytes: 1024,
  writeBytes: 0,
  resourceFee: "150000",
  memBytes: "4096",
});

export const normalCandidateBundle = buildExtendTtlBundle({
  extendTo: 100_000,
  readOnlyKeys: [keyContractData],
  cpuInsns: 120_000,
  readBytes: 1024,
  writeBytes: 0,
  resourceFee: "290000",
  memBytes: "4096",
});
