# Fee Payer Spend Statement

Totals the network fees a sponsor actually paid across a batch of classic and
fee-bump transactions. Each supported Horizon record is reduced to one outer
identity, the effective fee payer, and the integer `fee_charged` amount. Those
charges are grouped by payer and UTC day, with failed included transactions
shown on their own line.

Everything happens in the browser. The tool makes **no network requests** and
constructs, signs and submits **nothing**.

## Input format

Paste any of:

- a JSON array of Horizon transaction records
- `{ "records": [ ... ] }`
- a Horizon collection `{ "_embedded": { "records": [ ... ] } }`
- a single record object with `hash` or `id`

A local `.json` file can be chosen instead; it is read with `File.text()` and
never uploaded.

### Fields

| Field | Required | Meaning |
| --- | --- | --- |
| `hash` or `id` | yes | 64-character transaction hash |
| `source_account` | classic: yes for a payer fallback | Authorizing account. On a fee bump this is the **inner** source |
| `fee_account` | fee bump: yes, unless it can be filled from a paired row | Account Horizon charged |
| `fee_charged` | for a complete total | Actual charge in **integer stroops** |
| `created_at` | for a complete total | ISO-8601 timestamp; the UTC day is derived from it |
| `successful` | for a complete total | `false` still charged a fee and is listed separately |
| `inner_transaction.hash` | fee-bump outer records | Inner hash; its `fee_charged` is never added |
| `fee_bump_transaction.hash` | inner fee-bump records | Outer identity used for deduplication |
| `network` | no | Preserved when present |

Amounts are strings or safe integers. Floats, signs, exponents and decimal
stroops are rejected. Values past `Number.MAX_SAFE_INTEGER` must be strings.

## Units and variants

- **Unit:** stroops. 10,000,000 stroops = 1 XLM. The UI also shows the exact
  XLM equivalent using `BigInt`.
- **Classic:** payer is `fee_account` when present, otherwise `source_account`.
- **Fee bump outer:** `hash` is the outer identity. Payer is `fee_account`.
- **Fee bump inner:** identity is `fee_bump_transaction.hash`. The inner source
  is never treated as the payer.
- **Duplicate hash / inner+outer pair:** counted once. Inner and outer
  `fee_charged` values are never summed.

## The non-obvious decision

**A missing `fee_charged` is incomplete evidence, not zero, and not invalid
input.**

Spend reports usually substitute `max_fee` or drop the row. Both hide the fact
that the sponsor cannot yet account for that transaction. Absent charged fees,
timestamps, success flags, payers or outer hashes stay in the report as
incomplete evidence and are left out of the totals. Malformed values fail the
batch with a row and field reference so a short total is never shown as if it
were complete.

Invalid input, an empty result (`[]` or a collection with no records) and
incomplete evidence are three different outcomes.

## Limits

| Bound | Value | Why |
| --- | --- | --- |
| `MAX_INPUT_LENGTH` | 1,000,000 characters | Checked before `JSON.parse` |
| `MAX_FILE_BYTES` | 2 MB | Checked against `File.size` before a byte is read |
| `MAX_RECORDS` | 2,000 records | Bounded validation and render |

## Sample

Load sample fills the annotated batch in `fixtures/feePayerStatement.fixture.ts`.
Expected output:

- classic payer, 2026-04-01: 200 successful stroops and 150 failed stroops
- sponsor, 2026-04-01: 400 successful stroops
- classic payer, 2026-04-02: 100 successful stroops
- 700 successful stroops and 150 failed stroops in total
- two excluded rows: the duplicate classic hash and the inner fee-bump view

## Files

| Path | Responsibility |
| --- | --- |
| `lib/payer-resolution.ts` | Effective payer and outer-identity deduplication |
| `lib/daily-fees.ts` | Group charged stroops by payer and UTC day |
| `lib/records.ts` | Shape detection and per-record normalisation |
| `lib/stroops.ts` | Integer stroop parsing |
| `lib/utc-day.ts` | UTC calendar day from ISO timestamps |
| `components/PayerResolutionView.tsx` | Normalized inputs and exclusions |
| `components/DailyFeesView.tsx` | Daily totals linked back to source rows |
| `msw/handlers.ts` | Empty — offline |

## Safety

A value starting with `S` is rejected on the prefix alone. A pasted seed is
never decoded, stored in hook state, or rendered back. The form remounts after
that rejection so the seed leaves the textarea. If a secret key was pasted
here, treat it as compromised.
