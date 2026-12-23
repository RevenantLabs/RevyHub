# Asset Metadata Revision History

Wallet reviewers paste dated stellar.toml currency exports and compare one asset over time. The tool matches rows by exact asset code and issuer, then reports field-level changes to display name, description, icon and status.

## How it works

Everything runs locally. The document is a JSON object:

```json
{
  "code": "USDC",
  "issuer": "G...",
  "exports": [
    { "exportedAt": "2026-01-01", "toml": "[[CURRENCIES]]\\ncode = \\"USDC\\"\\n..." }
  ]
}
```

`exportedAt` is an ISO date. Each `toml` string may contain one or more `[[CURRENCIES]]` tables. Values are compared as exact pasted strings. Image and issuer URLs are never requested.

Matching keeps three outcomes distinct: a unique row, no row, or duplicate rows for the same code and issuer. A missing key is not the same as `field = ""`. Declarations that belong to another asset are listed as exclusions.

The non-obvious decision is that a declared `status = "live"` is treated as metadata text only. This tool never infers issuer verification from names, icons, descriptions or status.

An annotated sample can be loaded, replaced with reviewer input, or reset. Reset returns the form and results to the idle state so earlier findings are not retained.

Invalid input, an empty change list, and incomplete evidence are separate screens. Incomplete evidence covers a single export, a missing asset row, a duplicate declaration, or a currency table without code or issuer.

## Limits

- 200000 characters for the whole paste
- 24 dated exports
- 50000 characters per export body
- 64 currency rows per export

## Files

| Path | Responsibility |
| --- | --- |
| `lib/currency-snapshots.ts` | Match by code and issuer; keep missing, empty and duplicate rows distinct |
| `lib/field-revisions.ts` | Field-level changes over time without fetching URLs |
| `lib/toml-currency-parser.ts` | Read `[[CURRENCIES]]` tables and preserve key presence |
| `lib/export-document.ts` | Parse the dated JSON envelope |
| `lib/secret-scan.ts` | Reject secret seeds before decoding |
| `lib/outcome.ts` | Separate empty results from incomplete evidence |
| `components/CurrencySnapshotsView.tsx` | Inspect normalized inputs and exclusions |
| `components/FieldRevisionsView.tsx` | Render derived findings linked to source snapshots |
| `__tests__/currency-snapshots.test.ts` | Parsing, identity and boundary handling |
| `__tests__/field-revisions.test.ts` | Removed icon, restored description, ambiguous duplicate |

## Safety

This tool never asks for, stores, or echoes a secret key. Seeds are rejected on the `S` prefix. There is no telemetry, wallet connection, signing or submission.
