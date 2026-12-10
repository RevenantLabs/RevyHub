# Soroban Diagnostic Event Timeline

Offline decoder for Soroban RPC `simulateTransaction`, `getTransaction`, and raw `DiagnosticEvent` / `ContractEvent` XDR bundles.

## Protocol & Safety Guarantees

- **Bounded decode**: Caps input size (`131,072` chars), event count (`200`), per-event XDR size (`16,384` chars), and recursive `ScVal` display depth (`1..12`), marking truncated nodes explicitly without throwing.
- **Provenance separation**: Labels simulation responses and `diagnostic` / `system` events separately from committed `contract` events from a `getTransaction` result. Never fabricates a parent/child call tree from flat event lists.
- **Resilient malformed-row handling**: Mixed bundles retain decoded events while marking malformed entries inline with explicit error details.

## Security

- Fully offline (`networks: []`, `offline: true`, empty MSW handlers).
- Rejects Stellar secret seeds (`S...`) before decoding.
