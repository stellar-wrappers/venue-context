# Architecture

## Components

- `src/types.ts` — domain types (`AssetRef`, `OrderbookTop`, `HorizonOrderbookResponse`).
- `src/client.ts` — Horizon HTTP client (timeout, redacted errors, top-of-book parse).
- `src/index.ts` — public entry point.
- `docs/VENUE_CONTEXT.md` — venue context primer and the D10 boundary.

## Data flow

Caller → client (fetch order book, limit=1) → parse best bid/ask → domain types.
No global state; config (baseUrl, fetchImpl) injected via options.

## Boundary (D10)

Venue data is context only. It must never be used as a price input, score
input, or comparison baseline. See `docs/VENUE_CONTEXT.md`.
