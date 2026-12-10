# Offer Fill Evidence Reconciler

Offline reconciler for tracing one Stellar Horizon offer ID across bounded operation, effect, and trade JSON records.

## Guarantees & Evidence Rules

- **Exact asset & ID matching**: Offer ID is validated as a positive integer string (`BigInt`/string identity, never coerced to float). Selling and buying assets are canonicalized as `native` or `CODE:GISSUER`.
- **Stable deduplication**: Duplicate records carrying identical stable identifiers and matching values are dropped cleanly; records carrying the same ID with conflicting amounts are flagged under `contradictions`.
- **Never assumes removal equals full fill**: Distinguishes `offer_removed` followed by zero fills (`cancelled_no_fill`), removal after partial trades (`cancelled_or_removed_partial`), and removal without matching trade evidence (`removed_without_fill_evidence`).
- **Lossless arithmetic**: All amounts use exact 7-decimal `BigInt` stroop sums strictly within matching asset pairs.

## Security & Bounds

- Fully offline (`networks: []`, `offline: true`, empty MSW handlers).
- Secret seeds (`S...`) are rejected prior to parsing.
- Enforces `MAX_EVIDENCE_TEXT_LENGTH = 131_072` and `MAX_EVIDENCE_RECORDS = 400`.
