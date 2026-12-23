# Horizon Response Shape Comparator

Helps client developers review two sets of Horizon JSON responses before
changing providers. Both sides are parsed in this browser. The tool infers
field paths, observed JSON types and presence counts per endpoint, then
reports newly observed, absent, nullable and type-changing fields with sample
references.

> A sampled difference is never labelled a guaranteed breaking change. The
> other provider may still emit a field that these samples did not show.

## How it works

1. **Secret keys first.** Input whose trimmed text starts with `S`, or that
   contains a secret-seed shape, is refused before any other check and is
   never displayed (`lib/secret-scan.ts`).
2. **Bounds before parse.** The bundle is limited to 262,144 characters.
   Parsing then enforces 32 samples per side, depth 24, 8,000 nodes and
   8,192-character strings (`schema.ts`, `lib/json-document.ts`).
3. **Exact numbers.** JSON is walked with a local parser so number tokens stay
   strings. Integers are normalised with `BigInt` for display and are never
   rounded through floating point.
4. **Sampling.** `lib/shape-sampling.ts` records paths such as
   `balances[].asset_type`. Array positions are never field names. An empty
   array contributes the array path only.
5. **Comparison.** `lib/shape-comparison.ts` reports newly observed, absent,
   nullable and type-changing fields. Null versus missing is not collapsed:
   a path that was absent and later appears as `null` is newly observed.

No request is made. `msw/handlers.ts` is empty on purpose, and the hook test
asserts `fetch` is never called.

## Input format

A JSON object:

```json
{
  "network": "Test SDF Network ; September 2015",
  "baseline": [
    { "id": "baseline-account-full", "endpoint": "GET /accounts/{account_id}", "body": {} }
  ],
  "candidate": [
    { "id": "candidate-account-full", "endpoint": "GET /accounts/{account_id}", "body": {} }
  ]
}
```

| Field | Meaning |
| --- | --- |
| `network` | Optional identity string, kept exactly; never contacted |
| `baseline` / `candidate` | Non-empty arrays of samples |
| `id` | Unique string on that side, used as a finding reference |
| `endpoint` | Grouping key, for example `GET /accounts/{account_id}` |
| `body` | Any JSON value: the Horizon response body |

Units: presence counts are sample counts, not percentages. Depth is nesting
level. Character limits are Unicode code units of the pasted text.

## Supported variants

| Input | Handling |
| --- | --- |
| Horizon-shaped objects, arrays and primitives | Sampled |
| Empty arrays | Array path recorded; element fields stay unobserved |
| Mixed element types | Both JSON types recorded; evidence marked incomplete |
| `null` versus a missing key | Distinct observations |
| JSON numbers, including integers above `2^53-1` | Exact token preserved |
| Comments, trailing commas, JSONC | `malformed_json` |

## Annotated sample

Load **Load annotated sample** in the tool. Expected review findings:

- `GET /accounts/{account_id}`: `paging_token` absent on the candidate
- `last_modified_time` nullable on the candidate
- `home_domain`, `memo`, `balances[].buying_liabilities`, `flags.auth_clawback_enabled` newly observed
- `signers[].weight` type-changing (`number` → `string`)
- `GET /accounts/{account_id}/payments`: `_embedded.records[].amount` type-changing
- `GET /fee_stats`: incomplete evidence (endpoint only on the baseline)

## The non-obvious decisions

**Array indices are not names.** Horizon pages are lists. Treating `[0]` as a
field would make two records of the same shape look like different schemas.
Every element is merged under `[]`.

**Missing evidence is not an empty result.** An endpoint that exists on only
one side, an empty array, mixed element types, or a single sample on a side
makes evidence incomplete. An empty result is reserved for a complete
comparison that found no shape differences.

**Review, never a breaking-change verdict.** Sampling cannot see responses
that were not pasted. Every finding is classified `review`.

## Error codes

| Code | Meaning |
| --- | --- |
| `empty_input` | Nothing was pasted |
| `secret_key` | A secret seed was present |
| `input_too_large` | Character, string or network bound exceeded |
| `malformed_json` | Syntax error, with a line reference |
| `invalid_shape` | Envelope is not the documented object |
| `too_many_samples` | More than 32 samples on one side |
| `too_deep` | A body nests deeper than 24 |
| `too_many_nodes` | More than 8,000 JSON values |
| `invalid_sample` | A row is missing `id`, `endpoint` or `body` |
| `duplicate_id` | Two samples on one side share an id |

Every sample error names the side, the 1-based row and the field.

## Limits

- At most 262,144 characters, 32 samples per side, depth 24, 8,000 nodes
- Pasted text stays in memory and is rendered as text
- No telemetry, wallets, signing or network requests

## Safety

This tool never asks for, accepts or displays a secret key. Imported text is
inert. Nothing is uploaded, stored or logged.

## Files

| Path | Responsibility |
| --- | --- |
| `manifest.ts` | Registry metadata (`networks: []`, `offline: true`) |
| `schema.ts` | Secret, bound and envelope checks before sampling |
| `lib/json-document.ts` | Exact-number JSON parser |
| `lib/shape-sampling.ts` | Field paths, types and presence counts |
| `lib/shape-comparison.ts` | Review findings with sample references |
| `lib/responseShapes.ts` | Composes parse, sample and compare |
| `components/ShapeSamplingView.tsx` | Normalized inputs and exclusions |
| `components/ShapeComparisonView.tsx` | Findings linked to source samples |
