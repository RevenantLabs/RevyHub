# Ledger Chain Continuity Report

Paste public Horizon ledger headers or load a UTF-8 JSON file. The report checks only internal links within the supplied export. It does not prove consensus, network provenance or authenticity.

## Format and limits

Input is a JSON array of `{ "network": "testnet", "sequence": "100", "hash": "<64 hex>", "prev_hash": "<64 hex>" }` rows. A wrapper `{ "network": "testnet", "records": [...] }` or Horizon-style `{ "network": "testnet", "_embedded": { "records": [...] } }` also works. A row's `network` overrides the wrapper. `previous_hash` is accepted as an alternative to `prev_hash`. Sequence is a positive decimal ledger number, preferably a quoted string; JSON numbers must be safe integers. Hashes are 32-byte values encoded as 64 hexadecimal characters. No amounts, assets, issuers or time units are involved. Network names are compared exactly; surrounding whitespace is rejected, and the app's selected network is not used.

Maximum input size is 1 MB of UTF-8 before JSON parsing, and 1,000 rows. Seed-like values are rejected before parsing. Input stays in browser memory and is not sent, signed, stored or tracked. Imported strings render as React text.

## Sample and expected output

The built-in sample has five shuffled testnet rows: 102/B, 100/A, identical 102/B, conflicting 102/C, 104/D. Rows 1 and 3 are duplicates; row 4 conflicts at 102; sequences 101 and 103 are missing. Expected summary: 5 input rows, 1 duplicate, 1 conflict, incomplete evidence. Expected gaps: 101 and 103. Expected locally linked ranges: 100, 102 and 104 as isolated entries. Load the sample, inspect it, replace it with your own JSON, or reset to clear both input and result.

A matching previous hash establishes a local relation only. A conflicting sequence blocks range extension; this report never picks a preferred fork. A gap is displayed with exact missing start and end sequence. A one-header input is incomplete evidence.

## Files

`schema.ts` bounds and validates input; `lib/header-index.ts` groups variants; `lib/continuity-ranges.ts` computes local links and gaps; `lib/ledgerContinuity.ts` assembles the report; `components/` owns the accessible input and details; `hooks/` owns transient state; `__tests__/` and `e2e/` cover calculations and correction; `msw/handlers.ts` is empty because this tool makes no requests.
