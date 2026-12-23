# Pool Deposit Price Bounds Review

This offline tool compares a decoded `liquidityPoolDeposit` instruction with a pasted snapshot of the matching constant-product pool. It checks that both sides name the same pool, that reserves are in protocol order, and that `minPrice` and `maxPrice` are positive rationals whose range contains the observed reserve ratio.

## How it works

Paste one JSON document with `deposit` and `pool` objects. CamelCase and Horizon-style snake_case field names are both accepted. Pool IDs are 64-character hex strings. When the snapshot includes `feeBp` and two assets, the tool recomputes the constant-product pool ID and requires a three-way match.

stellar-core defines deposit price as `amountA / amountB`. For a non-empty snapshot this tool uses `reserveA / reserveB` and compares it with each bound by cross multiplication, so equality at either end is inside the range. Distances are signed reduced rationals: observed minus the named bound. Maximum instruction amounts are displayed and then ignored. The review never predicts consumed amounts, execution or minted shares.

An empty reserve list is an empty result. A pool whose two reserves are both zero is incomplete evidence because no observed ratio exists. Reversed bounds, reversed reserves, mismatched IDs and non-positive prices are invalid input with field paths.

## Input limits

- Document length is capped at 40,000 characters before JSON parsing.
- Amounts are 7-decimal strings converted to stroops with `BigInt`, up to int64.
- Price components are positive int32 values.
- Optional `network` is preserved when it is `testnet`, `mainnet`, `public` or `unknown`.
- Secret seeds are rejected and never echoed. The form remounts so the pasted seed does not remain on screen.

## Non-obvious decision

The observed ratio comes only from the snapshot reserves. Using `maxAmountA / maxAmountB` would invent a first-deposit price for an empty pool and would also drift from the ledger ratio after rounding. Empty pools therefore stay incomplete instead of being filled in from the instruction.

## Safety

The tool is offline, keeps input in memory, renders imported text as React text nodes, and never asks for a wallet, signature or secret key.
