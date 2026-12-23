# Payment Settlement Delay Distribution

Builds a latency report for support teams from timestamped submission records
and matching ledger confirmations. Submissions and confirmations are joined by
**network and transaction hash**. Retry timestamps stay on the payment; a
confirmation is counted once. Confirmed payments contribute first-attempt and
last-attempt delays, a sample size, and nearest-rank percentiles.

Everything happens in the browser. The tool makes **no network requests** and
constructs, signs and submits **nothing**.

## Input format

The document is a JSON object:

```json
{
  "submissions": [
    {
      "network": "testnet",
      "hash": "64 hexadecimal characters",
      "submittedAt": "1000",
      "assetIssuer": "G… optional"
    }
  ],
  "confirmations": [
    {
      "network": "testnet",
      "hash": "64 hexadecimal characters",
      "confirmedAt": "1500",
      "ledger": "12345",
      "assetIssuer": "G… optional"
    }
  ]
}
```

### Units

- Timestamps are Unix milliseconds.
- Delays are integer milliseconds: confirmation time minus the attempt time.
- Ledger numbers are decimal integer strings.

### Supported variants

| Variant | Rule |
| --- | --- |
| Integer millisecond strings | Preferred. Values past `Number.MAX_SAFE_INTEGER` stay exact because they never pass through `Number`. |
| ISO-8601 with a zone | `Z` or `±HH:MM`. Converted at millisecond precision. A zoneless stamp is rejected so the browser's local offset cannot shift a delay. |
| Hash case | Hex hashes join case-insensitively. The first spelling seen is displayed. |
| Network identity | `testnet`, `mainnet`, `public` and `futurenet` are distinct. `public` and `mainnet` are not aliases. |
| Optional `ledger` and `assetIssuer` | Preserved when present. An issuer must be a valid `G…` address. |
| JSON numbers | Rejected for timestamps and ledgers so a large integer cannot be rounded by `JSON.parse`. |

### Limits

| Bound | Value | Why |
| --- | --- | --- |
| `MAX_INPUT_LENGTH` | 1,000,000 characters | Checked before `JSON.parse` |
| `MAX_FILE_BYTES` | 2 MB | Checked against `File.size` before a byte is read |
| `MAX_SUBMISSIONS` | 5,000 | Bounded join and render |
| `MAX_CONFIRMATIONS` | 5,000 | Same reason |

## The non-obvious decision

**Invalid input, an empty result and incomplete evidence are three different
outcomes.**

Malformed JSON or a bad hash is an error with a row or field reference. Empty
arrays parse successfully and produce an empty report — there is nothing to
percentile, and that is not a validation failure. A missing confirmation, an
orphan confirmation, or a negative duration from clock skew is incomplete
evidence: the report still renders, the affected rows stay visible in Detail,
and those durations stay out of the percentiles.

Retries are the other decision that is easy to get wrong. Two submissions of
the same hash are two timestamps, not two confirmations. First-attempt delay
uses the earliest submission; last-attempt delay uses the latest. Extra
confirmation rows for the same identity are exclusions.

Nearest-rank percentiles use rank `ceil(p / 100 × n)` on the sorted valid
sample. A single valid sample therefore reports the same delay for p50, p90,
p95 and p99.

## Annotated sample

Load the sample from the form. It contains a retry, a missing confirmation, a
clock-skew row and two ordinary confirmations.

Expected output:

- Outcome: incomplete evidence
- First-attempt sample size 3; p50 3000 ms; p90/p95/p99 5000 ms
- Last-attempt sample size 3; p50 1500 ms; p90/p95/p99 5000 ms
- Incomplete evidence rows: 1
- Invalid durations excluded: 1

## Outcomes and error codes

| Code / outcome | When | What the copy tells the user |
| --- | --- | --- |
| `empty_input` | Nothing pasted | Paste JSON, choose a file, or load the sample |
| `invalid_input` | NUL bytes | Re-save as UTF-8 JSON |
| `input_too_large` | Over a documented bound | Split the export |
| `secret_key_rejected` | A value starts with `S` | Remove the key; it is never shown |
| `invalid_json` | Syntax error | Fix commas, quotes or brackets |
| `invalid_shape` | Missing `submissions` or `confirmations` | Use the documented object |
| `invalid_records` | A row or field failed | The message names the collection, row and field |
| `too_many_records` | Over the row caps | Split the batch |
| `file_read_failed` | Local file read rejected | Choose the file again |
| empty result | Both arrays empty | Add records |
| incomplete evidence | Missing match or negative delay | Inspect Detail; percentiles ignore those rows |

## Files

| Path | Responsibility |
| --- | --- |
| `manifest.ts` | Registry metadata — offline, no networks |
| `schema.ts` | Bounds, secret rejection, JSON shape and per-record validation |
| `lib/confirmation-join.ts` | Join by network and hash; keep retries; do not duplicate confirmations |
| `lib/delay-statistics.ts` | First/last delays, sample size, nearest-rank percentiles |
| `lib/timestamps.ts` | Exact timestamp parsing and delay subtraction |
| `lib/identity.ts` | Network identity and hash canonicalisation |
| `lib/secret-guard.ts` | Prefix-only secret rejection |
| `lib/limits.ts` | Documented input bounds |
| `lib/format.ts` | Delay, exclusion and error presentation |
| `lib/settlementDelay.ts` | Orchestrates join and statistics |
| `lib/settlementDelay.errors.ts` | Local file-read failures → this tool's codes |
| `hooks/useSettlementDelay.ts` | idle / loading / success / error |
| `components/ConfirmationJoinView.tsx` | Inspect normalised inputs and exclusions |
| `components/DelayStatisticsView.tsx` | Derived results linked back to source rows |
| `components/` | Form, result, empty, loading and panel |
| `__tests__/` | Join, statistics, schema, hook, component and a11y |
| `fixtures/` | Deterministic records and the annotated sample |
| `msw/handlers.ts` | Empty — an offline tool has nothing to mock |

## Safety

A value starting with `S` is rejected on its prefix alone, before any checksum
work, and is never rendered back. Tests assert the seed appears in neither hook
state nor the document after reset. If a secret key was pasted here, treat it
as compromised.
