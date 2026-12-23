# Simulation Return Value Comparison

Compares two captured Soroban simulation return values after a contract or
input change. Both pastes are decoded in the browser. Nothing is simulated,
signed or submitted.

## How it works

1. **Secrets and bounds first.** Each field is scanned for a secret seed
   (`S` plus 55 StrKey characters) and capped at 80,000 characters before
   `JSON.parse`. A refused seed is never echoed.
2. **Document shape.** A capture may be tagged ScVal JSON, canonical base64
   ScVal XDR, `{ status, retval }`, `{ status: "failed", error }`, or an RPC
   `results[0].xdr` object. `//` comments are allowed so the sample can be
   annotated.
3. **Typed decode.** `lib/typed-values.ts` walks supported variants with a
   depth of 16, 256 collection entries, and decimal-string integers.
4. **Diff.** `lib/return-deltas.ts` matches map entries by key identity, so
   reordering is not a change. Vector elements stay positional. Unchanged
   branches collapse in the detail view.

No request is made. `msw/handlers.ts` is empty on purpose.

## Input format

| Shape | Meaning |
| --- | --- |
| `{ "scvI32": "42" }` | Tagged ScVal JSON. Integers should be decimal strings. |
| `AAAABAAAACo=` | Canonical base64 ScVal XDR |
| `{ "status": "success", "retval": … }` | Successful capture. `retval: null` is void. |
| `{ "status": "failed", "error": "…" }` | Failed simulation |
| `{ "results": [{ "xdr": "…" }] }` | RPC-style simulate result |

Units: character counts are the pasted text length; integer payloads are
dimensionless decimal integers of the named width.

## Supported variants

`scvBool`, `scvVoid`, `scvU32`, `scvI32`, `scvU64`, `scvI64`, `scvTimepoint`,
`scvDuration`, `scvU128`, `scvI128`, `scvU256`, `scvI256`, `scvBytes`,
`scvString`, `scvSymbol`, `scvVec`, `scvMap`, `scvAddress`, `scvError`.

`scvContractInstance`, `scvLedgerKeyContractInstance` and `scvLedgerKeyNonce`
are unsupported. They make the report incomplete rather than guessed.

## The non-obvious decisions

**Failed is not empty.** A host error is a failed simulation. `scvVoid` is an
empty return. Those two outcomes are never collapsed into one another.

**Missing is not void.** A successful capture without `retval` is incomplete
evidence. Affected paths are `unknown`, never added or removed.

**Type beats digits.** `i32` `42` and `u32` `42` are a type change.

**Map order is ignored.** Keys are matched by canonical typed identity.

## Limits

- 80,000 characters per field, checked before parsing
- Depth 16, 256 entries, 4,096-character strings, 4,096-byte blobs
- Secret seeds are refused and never rendered

## Safety

This tool never asks for, accepts or displays a secret key. Imported text is
rendered as text. Nothing is uploaded, stored or logged.

## Files

| Path | Responsibility |
| --- | --- |
| `manifest.ts` | Registry metadata (`networks: []`, `offline: true`) |
| `schema.ts` | Secret and length bounds before parsing |
| `lib/typed-values.ts` | Bounded ScVal decode |
| `lib/return-deltas.ts` | Typed differences and collapsed unchanged branches |
| `lib/returnValueDiff.ts` | Capture normalisation and report composition |
| `components/TypedValuesView.tsx` | Normalized inputs and exclusions |
| `components/ReturnDeltasView.tsx` | Derived differences linked to source paths |
