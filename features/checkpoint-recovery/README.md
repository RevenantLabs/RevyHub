# Indexer Checkpoint Recovery Plan

Offline planner for public per-stream ledger checkpoints. It never requests a network endpoint or asks for a key. The network label is part of the result so exports from different chains are not mixed.

## Input

Paste UTF-8 JSON or load a local `.json` file. All ledger values are **decimal strings**, never JSON numbers, in the range 0–4294967295. Target, oldestRetained, latestRetained and maxBatch must be positive. The oldest/latest values are inclusive and must be supplied from the same network and retention source. `maxBatches` is a decimal string from 1 to 500 and caps visible batches **per stream**. The form accepts at most 64,000 characters, 64,000-byte files and 100 streams. Stream IDs are unique, up to 64 characters. Data stays in memory and is discarded on reset.

`inclusive` means `checkpoint` is the last processed ledger, so replay starts at checkpoint + 1; zero is accepted here as a pre-genesis checkpoint. `exclusive` means checkpoint already names the first unprocessed ledger and must be positive. All output batch endpoints are inclusive. No plan is generated for a stream whose first pending ledger is older than the oldest retained ledger, or when the target exceeds the latest retained ledger. Recover missing history or provide a complete retention window first. The planner does not assume a provider can supply any ledger outside the declared window.

## Annotated synthetic sample

The **Load annotated sample** button fills the form with this exact JSON. Comments here describe the expected output; JSON in the form has no comments.

```json
{"network":"testnet","target":"110","oldestRetained":"95","latestRetained":"110","maxBatch":"5","maxBatches":"3","streams":[{"id":"alpha","checkpoint":"100","semantics":"inclusive"},{"id":"beta","checkpoint":"106","semantics":"exclusive"},{"id":"gamma","checkpoint":"110","semantics":"inclusive"}]}
```

- `alpha` resumes at 101: batches 101–105 and 106–110.
- `beta` resumes at 106: batch 106–110.
- `gamma` is at the target: no batch.
- The summary is **Ready**, with 3 visible batches and 0 truncated streams.

Adverse case: change `alpha.checkpoint` to `90`. Its first pending ledger is 91, and ledgers 91–94 are outside retention. The result is **Incomplete evidence** and no batch is proposed for `alpha`. Other streams remain explicitly listed.

## Safety and scope

Text is size checked before JSON parsing. Seed-like text is discarded before analysis. Imported content is rendered as React text, without HTML interpretation. No telemetry, wallet, signing, submission or network request is used. The plan is an inspection aid; a live indexer must still verify network identity, retention evidence, and successful replay before advancing checkpoints.
