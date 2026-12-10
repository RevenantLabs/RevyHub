import { Keypair, StrKey, xdr } from "@stellar/stellar-sdk";

function makeUnion<T>(ctor: unknown, ...args: unknown[]): T {
  const Ctor = ctor as new (...a: unknown[]) => T;
  return new Ctor(...args);
}

const contractBytes = Buffer.alloc(32, 31);
export const NORMAL_CONTRACT_ID = StrKey.encodeContract(contractBytes);
export const NORMAL_USER_ACCOUNT = Keypair.fromRawEd25519Seed(
  Buffer.alloc(32, 32),
).publicKey();

export function buildDiagnosticEventXdr(params: {
  type: "contract" | "diagnostic" | "system";
  inSuccessfulContractCall: boolean;
  topics: xdr.ScVal[];
  data: xdr.ScVal;
  withContractId?: boolean;
}): string {
  const typeVal =
    params.type === "contract"
      ? xdr.ContractEventType.contract()
      : params.type === "system"
        ? xdr.ContractEventType.system()
        : xdr.ContractEventType.diagnostic();

  const ev = new xdr.ContractEvent({
    ext: makeUnion<xdr.ExtensionPoint>(xdr.ExtensionPoint, 0),
    contractId:
      params.withContractId === false ? null : Buffer.from(contractBytes),
    type: typeVal,
    body: makeUnion<xdr.ContractEventBody>(
      xdr.ContractEventBody,
      0,
      new xdr.ContractEventV0({
        topics: params.topics,
        data: params.data,
      }),
    ),
  });

  return new xdr.DiagnosticEvent({
    inSuccessfulContractCall: params.inSuccessfulContractCall,
    event: ev,
  }).toXDR("base64");
}

export const normalGetTransactionBundle = JSON.stringify(
  {
    diagnosticEventsXdr: [
      buildDiagnosticEventXdr({
        type: "diagnostic",
        inSuccessfulContractCall: true,
        topics: [xdr.ScVal.scvSymbol("fn_call"), xdr.ScVal.scvSymbol("transfer")],
        data: xdr.ScVal.scvU32(10),
      }),
      buildDiagnosticEventXdr({
        type: "contract",
        inSuccessfulContractCall: true,
        topics: [
          xdr.ScVal.scvSymbol("transfer"),
          xdr.ScVal.scvSymbol(NORMAL_USER_ACCOUNT.slice(0, 8)),
        ],
        data: xdr.ScVal.scvI128(
          new xdr.Int128Parts({
            hi: xdr.Int64.fromString("0"),
            lo: xdr.Uint64.fromString("50000000"),
          }),
        ),
      }),
    ],
  },
  null,
  2,
);
