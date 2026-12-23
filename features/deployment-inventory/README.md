# Contract Deployment Inventory

Builds a per-network inventory from **decoded** contract-creation records and
Wasm installation records that you paste or load from a local file. It indexes
contract IDs, deployment ledgers, executable variants and available Wasm hashes
with the source references you supplied, then joins deployments to installations
to show reuse, missing links and conflicting records.

Nothing is fetched from Horizon or RPC. `msw/handlers.ts` is empty on purpose.

## Input format

A single JSON object:

```json
{
  "network": "testnet",
  "deployments": [
    {
      "contractId": "C…",
      "ledger": "1000",
      "source": "ledger 1000 createContract …",
      "executable": { "variant": "wasm", "wasmHash": "<64 hex chars>" },
      "currentWasmHash": "<64 hex chars>"
    }
  ],
  "installations": [
    { "wasmHash": "<64 hex chars>", "ledger": "999", "source": "ledger 999 uploadContractWasm …" }
  ]
}
```

`network` may be `testnet`, `public` / `mainnet`, or the exact Stellar
passphrase. The passphrase is stored with the result.

### Units

| Field | Unit |
| --- | --- |
| `ledger` | Ledger sequence number, decimal **string**, inclusive range 1–4,294,967,295 |
| `wasmHash` / `currentWasmHash` | 32-byte SHA-256 of the Wasm, 64 hexadecimal characters |
| document size | Characters of pasted text, or bytes of a chosen file |

JSON **numbers** are refused for ledgers so values are never parsed as floats.

### Supported variants

| `executable.variant` | Meaning |
| --- | --- |
| `wasm` | Contract created with uploaded Wasm. `wasmHash` is the deployment-time code. |
| `stellar_asset` | Stellar Asset Contract. `asset` is `"native"` or `{ "code", "issuer" }`. Issuers are kept in full. |

Any other variant is `unsupported_variant`.

`currentWasmHash` is optional on Wasm rows. When it is omitted, current code is
**unknown** (incomplete evidence). When it differs from `executable.wasmHash`,
the contract upgraded: deployment-time code and current code stay distinct.

### Limits

- 256,000 characters of pasted text (checked before `JSON.parse`)
- 256,000 bytes per file (`File.size` checked before the read)
- 500 deployments and 500 installations
- 200 characters per source reference

## How it works

1. **Secrets and bounds first.** A value that starts with `S`, or that contains
   a secret-seed shape, is refused and never echoed. Size limits run next.
2. **Index.** `lib/deployment-records.ts` validates each row and records
   contract ID, ledger, variant, hashes and source. Identical repeats collapse.
3. **Join.** `lib/code-reuse.ts` reports shared hashes, missing installations,
   conflicting duplicates, upgrades, unknown current code and unreferenced
   installations. Native-asset executables are not joined to Wasm installations.
4. **Outcomes.** Invalid input is an error with a row or field reference. A
   valid document with no rows is an **empty result**. Missing installations or
   unknown current code keep the inventory and mark evidence **incomplete**.

## The non-obvious decision

Deployment-time code and current code are never collapsed into one hash. Two
contracts can share the Wasm they were created with even after one of them
upgrades; reuse is therefore reported per phase (`deployment` vs `current`).
A native asset executable has no Wasm hash, so a missing installation is not
inferred for it.

## Sample

**Load sample** fills the annotated fixture: two contracts sharing one hash,
one native-asset executable, one missing installation, and one upgrade.
Expected: 4 contracts, 1 deployment-time reuse, 1 native asset, 1 missing
installation, 1 code change, incomplete evidence.

## Error codes

| Code | Meaning |
| --- | --- |
| `empty_input` | Nothing pasted |
| `too_large` | Over the character, byte or row bound |
| `secret_key_rejected` | A secret seed was present |
| `invalid_json` | Not a JSON object |
| `invalid_network` | Network missing or unknown |
| `invalid_record` | A row or field failed validation (location included) |
| `unsupported_variant` | Executable variant other than `wasm` or `stellar_asset` |
| `read_failed` | The browser could not read the file |

## Safety

This tool never asks for, accepts or displays a secret key. Imported strings
are rendered as text. Input stays in memory. There is no telemetry, wallet,
signing or submission.
