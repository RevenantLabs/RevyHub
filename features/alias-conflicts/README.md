# Account Alias Conflict Detector

Compare two public Stellar address books locally. Nothing is uploaded, stored across reloads, signed, or submitted. The tool makes no network requests. The current app network switch does not affect an export's declared network.

## Format and limits

Each input is UTF-8 JSON, pasted or loaded from a local `.json` file. Each export is an object with `network` (`testnet` or `mainnet`) and `contacts` (an array of up to 100 rows). Each row has an `alias` (1–80 characters) and checksummed `address` (G or M). An optional `muxedId` must be an unsigned decimal string from 0 through 18446744073709551615. It must match an M address's encoded ID. A G address plus `muxedId` identifies the corresponding muxed destination. An optional `assetIssuer` must be a checksummed G address and is preserved for inspection without changing destination identity. The original M address is retained alongside its base G address. No amounts are used. Each input is limited to 32,000 characters; local files are checked before reading at 32,000 bytes.

## Annotated sample

The **Load annotated sample** button loads two deterministic testnet exports. Export 1 has `Treasury → account A`, `Ops → account A, muxed ID 2`, and `Savings → account B`. Export 2 has `treasury → account B`, `Operations → account A, muxed ID 2` (encoded as M), and `Vault → account B`.

Expected: one alias conflict (`treasury`, which points at A and B) and two destinations with multiple labels (account B has `Savings`/`treasury`/`Vault`; account A with muxed ID 2 has `Ops`/`Operations`). The original labels remain visible. Result links identify the exact export and row. Case folding and Unicode NFKC normalization are only used to compare aliases; network and muxed ID stay part of destination identity. Repeated alias/destination rows within the same export are excluded and counted. An empty contacts array is accepted as incomplete evidence, never as a clean result.

## Safety and interaction

Private keys are rejected and cleared from the form. Validation names the export, row, and field where possible without repeating the rejected value. Any edit, file replacement, sample load, or reset clears old results. All work stays in memory. The result uses headings, lists, focusable source targets, and keyboard-operable links. Mobile and desktop share the same content with a responsive result layout.

## Browser journey

With the local dev server running and Playwright Chromium installed, run `node features/alias-conflicts/e2e/offline-journey.mjs` from the repository root. It corrects malformed input, takes the browser offline, compares the sample, resets, and writes `desktop.png` and `mobile.png` in `e2e/`.
