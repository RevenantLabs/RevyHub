# Transaction Dependency Map

Reads several **unsigned, already decoded** transaction drafts and shows the
ordering constraints between them. Account creation, trustline establishment
and supported payments become a dependency graph: satisfiable drafts are
ordered, missing prerequisites are listed, and a cycle is reported rather than
silently ordered.

Everything happens in the browser. The tool makes **no network requests** and
constructs, signs and submits **nothing**. It does not decode XDR by sending
an envelope anywhere.

## Document format

Root object:

| Field | Meaning |
| --- | --- |
| `format` | Must be `revyhub.decoded-drafts.v1` |
| `network` | `testnet`, `mainnet` or `futurenet` — identity only, never queried |
| `drafts` | Array of unsigned drafts |
| `evidence` | Optional ledger snapshot. Omit it and unknown accounts/trustlines become **incomplete evidence** |

Each draft:

| Field | Meaning |
| --- | --- |
| `id` | Unique draft id |
| `sourceAccount` | `G…` source for operations that omit their own source |
| `operations` | Operations in the order they must stay |

Supported operations:

| Type | Fields | Units / notes |
| --- | --- | --- |
| `createAccount` | `destination`, `startingBalance` | Balance is a decimal string, at most 7 places |
| `changeTrust` | `asset` or `line`, optional `limit` | Limit defaults to the protocol maximum. `"0"` removes a line |
| `payment` | `destination`, `asset`, `amount` | Amount is a decimal string, at most 7 places |

Assets are `{ "code": "XLM" }` or `{ "type": "native" }` for lumens, and
`{ "code": "USDC", "issuer": "G…" }` for issued assets. Code and issuer are
kept together.

Unsupported operation types are listed as exclusions. They do not reorder the
supported operations around them.

## Evidence

When `evidence` is present:

- `accounts`: `G…` ids that already exist
- `trustlines`: `{ "account": "G…", "asset": { … } }`

A payment whose destination is missing from evidence and is not created by
another draft is an **unresolved** missing account. The same payment with
`evidence` omitted is **incomplete evidence**, not a confirmed miss.

## Ordering

Drafts move as whole units. Operations inside a draft keep their original
order. A later draft may depend on an earlier draft that creates an account
or opens a trustline the later draft needs. Independent drafts keep input
order among themselves.

A cycle is listed with its draft ids and those drafts are left unordered.

## Sample

Load the annotated sample in the UI. Expected order:

`create-payee` → `open-trustline` → `pay-payee`

The sample evidence lists the source, the issuer and the source USDC
trustline. The payee does not exist until the first draft runs.

## Limits

| Bound | Value |
| --- | --- |
| `MAX_INPUT_LENGTH` | 500,000 characters, checked before `JSON.parse` |
| `MAX_FILE_BYTES` | 1,000,000 bytes, checked against `File.size` |
| `MAX_DRAFTS` | 100 |
| `MAX_OPERATIONS_PER_DRAFT` | 100 |
| `MAX_TOTAL_OPERATIONS` | 1,000 |

## The non-obvious decision

**A cycle is a result, not a sort key.**

A topological sort can still emit *some* order for a cyclic graph if leftover
nodes are appended. That would hide the constraint this tool exists to show.
Leftover drafts stay unordered, the cycle path is named, and drafts that wait
on the cycle are listed as blocked.

Empty `drafts: []` is an **empty result**, not invalid input. Invalid JSON,
bad addresses and signed material are **invalid input**. Missing ledger
evidence is neither of those.

## Safety

A value starting with `S` is rejected on the prefix alone and is never echoed.
Signed envelopes, `signatures` and secret fields are rejected as signed
material. Fixture addresses are derived from fixed seeds.

## Files

| Path | Responsibility |
| --- | --- |
| `lib/draft-requirements.ts` | Extract create, trustline and payment requirements |
| `lib/dependency-order.ts` | Graph, satisfiable order, unresolved items and cycles |
| `lib/document.ts` | Decoded draft document reader |
| `lib/map.ts` | Parse, extract and order |
| `components/DraftRequirementsView.tsx` | Normalized inputs and exclusions |
| `components/DependencyOrderView.tsx` | Order, cycles, unresolved items and source links |
| `msw/handlers.ts` | Empty — offline |
