import { Keypair, xdr } from "@stellar/stellar-sdk";

const seed = (byte: number) => Keypair.fromRawEd25519Seed(Buffer.alloc(32, byte));

export const secretSeed = seed(7).secret();
export const accountId = seed(7).publicKey();

export const sampleBefore = `// Successful simulation returning a signed 32-bit integer.
// Expected: type change at $ — i32 "42" versus u32 "42". Digits match; types do not.
{
  "status": "success",
  "retval": { "scvI32": "42" }
}
`;

export const sampleAfter = `// Same digits, unsigned type. This is a difference.
{
  "status": "success",
  "retval": { "scvU32": "42" }
}
`;

export const i32Capture = `{
  "status": "success",
  "retval": { "scvI32": "42" }
}`;

export const u32Capture = `{
  "status": "success",
  "retval": { "scvU32": "42" }
}`;

export const mapBefore = `{
  "status": "success",
  "retval": {
    "scvMap": [
      { "key": { "scvSymbol": "b" }, "val": { "scvU32": "2" } },
      { "key": { "scvSymbol": "a" }, "val": { "scvU32": "1" } }
    ]
  }
}`;

export const mapAfterReordered = `{
  "status": "success",
  "retval": {
    "scvMap": [
      { "key": { "scvSymbol": "a" }, "val": { "scvU32": "1" } },
      { "key": { "scvSymbol": "b" }, "val": { "scvU32": "2" } }
    ]
  }
}`;

export const vecBefore = `{
  "status": "success",
  "retval": { "scvVec": [ { "scvU32": "1" }, { "scvU32": "2" }, { "scvU32": "3" } ] }
}`;

export const vecMissingLast = `{
  "status": "success",
  "retval": { "scvVec": [ { "scvU32": "1" }, { "scvU32": "2" } ] }
}`;

export const unsupportedCapture = `{
  "status": "success",
  "retval": { "scvLedgerKeyContractInstance": null }
}`;

export const voidCapture = `{
  "status": "success",
  "retval": { "scvVoid": null }
}`;

export const failedCapture = `{
  "status": "failed",
  "error": "HostError: Error(Contract, #1)"
}`;

export const missingRetvalCapture = `{
  "status": "success"
}`;

export const i32Xdr = xdr.ScVal.scvI32(42).toXDR("base64");
export const u32Xdr = xdr.ScVal.scvU32(42).toXDR("base64");

export const rpcSuccess = JSON.stringify({
  results: [{ xdr: i32Xdr }],
  latestLedger: 1
});
