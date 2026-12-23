# Bulk Payout Duplicate Review

This offline tool compares an earlier payout batch with the next batch a treasury operator is about to approve. It fingerprints each row by destination, network, memo type, issuer and amount, then pairs exact matches one to one.

## How it works

Paste one JSON document with `earlier` and `next` batches. CamelCase and snake_case field names are both accepted. Each row keeps its original batch id and row reference. Destinations may be `G…` or muxed `M…` addresses. Muxed IDs stay part of the destination, so two muxed payees on the same base account never collapse into one.

Exact fingerprints pair greedily in original order. A second identical next row after the earlier counterpart is already used is an intentional repeat. A reused payment reference whose destination, amount, network, memo type or issuer changed is a reference conflict. Rows are annotated and retained. The review never deletes a payout automatically.

## Input limits

- Document length is capped at 80,000 characters before JSON parsing.
- Each batch may contain at most 400 rows.
- Amounts are positive 7-decimal strings converted with `BigInt`.
- Network may be `testnet`, `public`, `mainnet`, `futurenet`, or the matching passphrase.
- Secret seeds are rejected and never echoed. The form remounts so the pasted seed does not remain on screen.

Empty batches on both sides are an empty result. A missing row list on one side is incomplete evidence.

## Non-obvious decision

Fingerprint identity uses the full destination string, including a muxed ID. Flattening `M…` to its base `G…` account would hide a different payee and would also hide a reused reference that only changed the muxed ID.

## Safety

The tool is offline, keeps input in memory, renders imported text as React text nodes, and never asks for a wallet, signature or secret key.
