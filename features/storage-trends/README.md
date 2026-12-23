# Contract Storage Size Trends

Compares ordered offline exports of encoded Soroban ledger entries and reports
how contract storage grew: per-snapshot encoded byte totals, resized values,
newly observed keys, and the largest growth contributors. Nothing is fetched,
signed or submitted.

## How it works

1. **Bounds first.** Pasted text is capped at 524,288 characters before
   `JSON.parse`. A secret seed is refused on the `S` prefix, and again if a
   seed is embedded in the document (`schema.ts`).
2. **Document shape.** `lib/document-parse.ts` reads `storage-trends.v1`
   snapshots, pages and rows. Ledger sequences are exact integer strings.
3. **Identity and lengths.** `lib/entry-sizes.ts` decodes each LedgerKey and
   LedgerEntry, checks that contract, durability and canonical key agree, and
   measures the decoded entry length. A declared `encodedBytes` must match.
   Surviving rows are grouped by contract, durability and canonical key.
4. **Growth.** `lib/growth-ranking.ts` totals each snapshot and ranks keys
   whose encoded size increased. A key missing from a later snapshot is a
   removal only when that snapshot is complete.

No request is made. `msw/handlers.ts` is empty on purpose.

## Input format

```json
{
  "format": "storage-trends.v1",
  "networkPassphrase": "Test SDF Network ; September 2015",
  "contractId": "C…",
  "rent": { "stroopsPerEncodedByte": "3" },
  "snapshots": [
    {
      "ledgerSeq": "1000",
      "complete": true,
      "expectedPageCount": 1,
      "pages": [
        {
          "index": 0,
          "entries": [
            {
              "ledgerKeyXdr": "…",
              "ledgerEntryXdr": "…",
              "encodedBytes": "80"
            }
          ]
        }
      ]
    }
  ]
}
```

RPC-style aliases `key` / `xdr` are accepted in place of `ledgerKeyXdr` /
`ledgerEntryXdr`. Units: encoded sizes are bytes of decoded LedgerEntry XDR.
Ledger sequences are unsigned integers. Rent, when present, is an integer
stroops-per-byte rate and is reported separately from byte totals.

## Supported variants

| Input | Handling |
| --- | --- |
| `storage-trends.v1` contract-data LedgerKey + LedgerEntry | Measured and grouped |
| Persistent or temporary durability | Grouped separately |
| TTL or classic ledger entries | Excluded and listed |
| Other `format` values, unknown durability | `unsupported_variant` |
| `complete: false` or a missing page | Partial snapshot; absences are unknown |

## The non-obvious decision

**A missing page is not a removal.** If the later snapshot is partial, a key
that is absent may simply sit on the page that was not exported. The report
labels that absence `unknown_absence` and marks evidence incomplete. Removals
are asserted only when the later snapshot is complete.

**Encoded bytes stay independent of rent.** Totals are integer byte counts.
A rent estimate is `encodedBytes * stroopsPerEncodedByte` and is shown in its
own column. The two figures are never added together.

## Limits

- 524,288 characters before parsing; 32 snapshots; 64 pages per snapshot;
  256 entries per page; 2,048 entries in total.
- Snapshots must be strictly increasing by `ledgerSeq`.
- `lastModifiedLedgerSeq` on an entry cannot be after its snapshot ledger.

## Safety

This tool never asks for, accepts or displays a secret key. Pasted text stays
in memory. Imported labels are rendered as text. There is no telemetry.

## Files

| Path | Responsibility |
| --- | --- |
| `manifest.ts` | Registry metadata (`networks: []`, `offline: true`) |
| `schema.ts` | Length bound and secret rejection before parsing |
| `lib/document-parse.ts` | JSON shape, ledger order and path-tagged errors |
| `lib/entry-sizes.ts` | Ledger identity, encoded lengths and grouping |
| `lib/growth-ranking.ts` | Snapshot totals, contributors, partial vs removal |
| `lib/storageTrends.ts` | Composes the report |
| `components/EntrySizesView.tsx` | Grouped inputs and exclusions |
| `components/GrowthRankingView.tsx` | Totals, ranking and source links |
| `fixtures/` | Derived XDR sample and adverse documents |
