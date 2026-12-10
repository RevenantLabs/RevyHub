# TTL Extension Simulation Cost Comparator

Offline comparator for two recorded Soroban `extendFootprintTtl` simulation responses and their transaction envelopes.

## Behavior & Evidence Rules

- **Compatible operation guard**: Verifies both transaction envelopes contain an `extendFootprintTtl` operation (`Operation.extendFootprintTtl`) and reports exact ledger targets (`baseline`, `candidate`, `delta`).
- **Canonical footprint matching**: Decodes footprint `readOnly` / `readWrite` `LedgerKey`s via `@stellar/stellar-sdk` XDR serialization, separating shared, added, and missing keys.
- **Exact BigInt metrics & unavailable reporting**: Computes CPU instruction, memory, read bytes, write bytes, and `minResourceFee` (stroops / XLM) using `BigInt` without rounding large integer fees. Missing simulation fields or failed simulation errors (`simulation.error`) are explicitly surfaced as unavailable / `evidenceGaps`.
- **Offline & secret-safe**: Set to `networks: []` and `offline: true`, rejecting any pasted secret seed (`S...`).
