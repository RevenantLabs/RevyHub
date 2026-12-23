# Direct Payment Readiness Review

Explains why a batch of recipients may be unable to receive **one issued asset**,
using only the account snapshots you paste. The tool joins each payment to its
destination and trustline, then walks remaining capacity in row order.

Everything happens in the browser. The tool makes **no network requests** and
constructs, signs and submits **nothing**.

## How it works

1. Bound the pasted or loaded text, reject secret seeds, then parse JSON.
2. `lib/recipient-index.ts` joins each payment to a snapshot and trustline.
   A missing snapshot is incomplete evidence. A present snapshot with no
   matching trustline is a known gap. Those two outcomes stay distinct.
3. `lib/capacity-ledger.ts` classifies issuer returns, authorization blockers
   and capacity shortfalls in row order. Remaining room is
   `limit − balance − buying_liabilities`. Only a ready row consumes capacity,
   so two payments that each fit alone can fail together.

A payment to the asset issuer is an **issuer return**: the issuer does not hold
a trustline for its own asset.

## The non-obvious decision

**Missing evidence is a result, not a validation error.**

A destination with no snapshot cannot be declared unable *or* able to receive.
Treating that as invalid input would hide the rows that *can* be classified.
The review therefore succeeds with `incomplete_evidence`, and the missing
snapshot stays visible next to restricted trustlines and capacity shortfalls.

Invalid input is reserved for documents the tool cannot interpret: bad JSON,
a secret key, a non-string amount, or a field the row references by name.

An empty `payments` array is also a successful result — an empty review, not a
syntax error.

## Format, units, variants

The document is a JSON object:

```json
{
  "asset": { "code": "CREDIT", "issuer": "G…" },
  "payments": [{ "destination": "G…", "amount": "3.0000000" }],
  "snapshots": [
    {
      "accountId": "G…",
      "balances": [
        {
          "asset_code": "CREDIT",
          "asset_issuer": "G…",
          "balance": "2.0000000",
          "limit": "10.0000000",
          "buying_liabilities": "1.0000000",
          "selling_liabilities": "0.0000000",
          "is_authorized": true
        }
      ]
    }
  ]
}
```

| Item | Rule |
| --- | --- |
| Amounts | Decimal **strings** with at most 7 places. JSON numbers are rejected. |
| Units | Stellar units; internally exact stroops via `BigInt`. |
| Asset | One issued credit asset. Native XLM is out of scope. |
| Addresses | Checksum-valid `G…` accounts. Muxed `M…` addresses are not accepted. |
| Snapshots | Horizon-style `account_id` / `balances` or camelCase equivalents. |
| Trustlines | Native and liquidity-pool rows are ignored. Credit rows need code, issuer, amounts and `is_authorized`. |
| Variants | `buyingLiabilities` / `buying_liabilities`; `accountId` / `account_id`. |

Load the annotated sample to see expected verdicts: ready, cumulative capacity
shortfall, restricted trustline, missing snapshot, issuer return, missing
trustline. Replace the sample with your own JSON, or Reset to clear both the
input and the previous result.

## Limits

| Bound | Value |
| --- | --- |
| `MAX_INPUT_LENGTH` | 500,000 characters, checked before parse |
| `MAX_FILE_BYTES` | 1 MB, checked against `File.size` before a read |
| `MAX_PAYMENTS` | 500 rows |
| `MAX_SNAPSHOTS` | 500 accounts |
| `MAX_TRUSTLINES_PER_SNAPSHOT` | 50 balance rows |

## Files

| Path | Responsibility |
| --- | --- |
| `manifest.ts` | Offline registry metadata |
| `schema.ts` | Size bounds, secret scan, document parse entry |
| `lib/limits.ts` | Documented input bounds |
| `lib/addresses.ts` | Public-key checks and secret-prefix rejection |
| `lib/amounts.ts` | Stroop conversion and capacity arithmetic |
| `lib/parse-document.ts` | JSON shape, row and field issues |
| `lib/recipient-index.ts` | Join payments to snapshots and trustlines |
| `lib/capacity-ledger.ts` | Row-order classification and remaining capacity |
| `lib/recipientReadiness.ts` | Orchestrates index + ledger into a report |
| `lib/recipientReadiness.errors.ts` | Local file-read failures → codes |
| `lib/format.ts` | Presentation helpers |
| `hooks/` | idle / loading / success / error |
| `components/` | Form, summary, detail, empty, loading and error UI |
| `__tests__/` | Logic, hook, component, keyboard and a11y tests |
| `fixtures/` | Sample document built from fixed seeds |
| `msw/handlers.ts` | Empty — an offline tool has nothing to mock |

## Safety

A value starting with `S` is rejected on its prefix alone, before any checksum
work, and is never rendered back. Tests assert the seed appears in neither hook
state nor the result document. If a secret key was pasted here, treat it as
compromised.
