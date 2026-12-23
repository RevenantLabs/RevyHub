# Asset Conversion Route Graph

Inspect connectivity between Stellar assets using pasted order book and pool pair snapshots. The tool builds a directed graph, then lists simple candidate routes within a hop limit.

## How it works

Everything runs offline in the browser. There is no Horizon request, wallet, signing or submission.

Order books contribute one directed edge from the selling asset to the buying asset. The reverse conversion needs its own snapshot. Liquidity pools contribute both directions for the same venue id. Parallel venues stay separate even when they name the same pair.

Asset identity always includes the issuer. `USDC` from issuer A is not the same node as `USDC` from issuer B. Native XLM has no issuer.

Each edge keeps venue kind, venue id and snapshot provenance (`snapshotId`, ledger, capture time, network). Amounts, if present, are ignored. Empty bid and ask arrays exclude the book. The result is connectivity evidence only: it does not imply executable liquidity, depth or a price.

Simple routes never repeat an asset, so a cycle cannot explode the search. Enumeration stops at 50 stored routes and then reports truncation. Weakly connected components show when the snapshot is disconnected.

The annotated sample is loaded from a fixture with checksummed issuers. Loading it, replacing the JSON, or resetting the form clears any previous result.

## Input

Paste JSON or choose a local file. Length is checked before parsing. File size is checked before the file is read.

```json
{
  "network": "testnet",
  "snapshotId": "sample-conversion-graph",
  "orderBooks": [{ "id": "ob-1", "selling": "native", "buying": { "code": "USDC", "issuer": "G..." } }],
  "pools": [{ "id": "pool-1", "assetA": "USDC:G...", "assetB": "EURC:G..." }]
}
```

Hop limit is an integer from 1 to 6. Source and destination use `native`, `XLM`, or `CODE:GISSUER`. At most 200 venues and 200,000 snapshot characters are accepted.

## Files

| Path | Responsibility |
| --- | --- |
| `lib/venue-edges.ts` | Directed edges, issuers, venues, provenance |
| `lib/bounded-routes.ts` | Simple routes, hop limit, components, truncation |
| `components/VenueEdgesView.tsx` | Normalised edges and exclusions |
| `components/BoundedRoutesView.tsx` | Routes linked back to source venues |
| `schema.ts` | Bounds, JSON parse, secret rejection |
| `msw/handlers.ts` | Empty; the tool makes no requests |

## Safety

This tool never asks for, stores or echoes a secret key. Seeds are rejected on the `S` prefix before any checksum work. Input stays in memory and is discarded on reset.
