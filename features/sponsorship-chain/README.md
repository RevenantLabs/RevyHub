# Sponsorship Chain Validator

This offline tool pairs begin and end sponsorship operations in a decoded transaction before review. It never signs, submits, contacts a network, or persists input.

## Input

Paste a JSON object or select a local JSON file. The root needs a public G or M `transactionSource` (also `sourceAccount` or `source_account`), optional string `network` label (also `networkPassphrase` or `network_passphrase`), and an `operations` array in transaction order. Each row needs a `type`; optional public G or M `source` (also `sourceAccount` or `source_account`) overrides the transaction source. A `beginSponsoringFutureReserves` or `begin_sponsoring_future_reserves` row needs `sponsoredId` or `sponsored_id`. End variants are `endSponsoringFutureReserves` and `end_sponsoring_future_reserves`. Other operation types stay visible as context and are not interpreted. Extra fields, including asset issuers and amounts, remain visible as decoded JSON in each operation detail. Numeric amounts, IDs and sequence values must be strings: JSON numbers are refused because they can lose precision. The tool does not claim to validate transaction authorization or ledger effects.

The limit is 65,536 characters and 100 operation rows. Text is bounded before JSON parsing and secret-seed-shaped strings are refused before parsing. A refused seed clears the form. Local file data and pasted text remain in memory. No telemetry, wallets, signing, or submission is involved.

The browser journey in `e2e/browser-journey.mjs` checks correction after invalid JSON, runs the sample with browser network access disabled, resets the result, and saves desktop and mobile screenshots beside the script. Start the development server first, then run the script from the repository root.

## Annotated sample

The Load annotated sample button inserts this synthetic testnet example. Addresses come from fixed test seeds in the fixture, so they are valid public addresses.

1. Begin sponsorship: source is omitted, so the transaction source sponsors the new account.
2. Create account: source inherits the transaction source and destination is the sponsored account; this operation is retained for context.
3. End sponsorship: source is the sponsored account, matching the active begin at row 1.

Expected summary: **All sponsorship begins have matching ends**. Expected finding: **Matched begin and end**, operation 1 → operation 3. The create-account row remains in normalized inputs.

An adverse example in `fixtures/adverse.fixture.ts` has an unmatched end at row 1 and a begin without a final end at row 2. Its summary is **Incomplete evidence or conflicting sponsorship**.

## Interpretation

Operation numbers in the UI are one-based; indexes in domain results are zero-based. Active sponsorship is keyed by the underlying G account, so different muxed IDs of one account share a sponsorship relationship. An end closes the active begin for its effective source. Duplicate begins, self sponsorship, and recursive chains are flagged. A missing end leaves evidence incomplete. A valid input with no sponsorship operations yields an empty result, distinct from invalid JSON. The network label is displayed without making a network request.
