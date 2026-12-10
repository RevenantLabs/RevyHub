# Sponsorship Transfer Impact Auditor

Offline auditing tool for comparing Stellar sponsorship assignments between two ledger entry snapshots (`LedgerEntry` / `LedgerEntryData` XDR) using an explicitly supplied XLM base reserve.

## Supported Variants & Provenance

- **Canonical ledger entry types**: `account`, account `signer` (`AccountEntryExtensionV2.signerSponsoringIDs`), `trustline`, `offer`, `data`, `claimableBalance` (weighted by `claimants.length`), and `liquidityPool` (2 reserve units).
- **Snapshot formats**: JSON object `{ "ledgerSeq": "...", "entries": [...] }` or newline-separated base64 `LedgerEntry` (preferred) / `LedgerEntryData` XDR entries.
- **Explicit evidence gaps**: If an account's `AccountEntryExtensionV2` (`numSponsored` / `numSponsoring`) disagrees with the sponsor counts observed across the decoded entries, or if a snapshot only provides `LedgerEntryData` without `LedgerEntryExtensionV1.sponsoringId`, the tool surfaces `evidenceGaps` rather than silently adjusting numbers.

## Bounds & Security

- Fully offline (`networks: []`, `offline: true`, empty MSW handlers).
- Rejects Stellar secret seeds (`S...`) prior to parsing and clears inputs on redaction.
- Enforces `MAX_SNAPSHOT_TEXT_LENGTH = 131_072` and `MAX_ENTRIES_PER_SNAPSHOT = 200`.
- All XLM and stroop calculations use `BigInt` strings without floating-point coercion.
