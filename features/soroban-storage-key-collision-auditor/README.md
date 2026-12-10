# Soroban Storage Key Collision Auditor

Offline tool for canonicalizing Soroban storage keys (`LedgerKey` XDR and typed `(contractId, durability, key)` descriptors) to detect duplicate keys across contracts and storage durabilities.

## Key Design Decisions

- **Canonical binary XDR identity**: Typed descriptors (`symbol`, `string`, `u32`, `i32`, `u64`, `address`, nested `vec`/`map`, or base64 `ScVal` XDR) are serialized via `@stellar/stellar-sdk` into canonical `xdr.LedgerKey.toXDR("base64")` bytes. Equivalent representations (`LedgerKey` XDR vs typed descriptor) collide accurately, whereas distinct ScVal variants such as `scvSymbol("k")` vs `scvString("k")`, different `contractId`s, or different durabilities (`persistent` vs `temporary` vs `instance`) remain distinct.
- **Row isolation**: Invalid or malformed entries are recorded in `invalidRows` with original `rowId` / `rowIndex` without discarding valid keys in the batch.
- **Bounds & security**: Enforces `MAX_KEY_ENTRIES = 100`, offline execution (`networks: []`, `offline: true`), and secret-seed rejection.
