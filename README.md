# @stellar-wrappers/venue-context

[![CI](https://github.com/stellar-wrappers/venue-context/actions/workflows/ci.yml/badge.svg)](https://github.com/stellar-wrappers/venue-context/actions/workflows/ci.yml)
[![Scorecard](https://github.com/stellar-wrappers/venue-context/actions/workflows/scorecard.yml/badge.svg)](https://github.com/stellar-wrappers/venue-context/actions/workflows/scorecard.yml)

Stellar venue context: top-of-book from the Stellar DEX orderbook for a given
asset pair. **Context only** — never used as a price input (decision D10).

Part of the `stellar-wrappers` organization, consumed by `wrapper-check`. Pure
TypeScript library with no runtime dependencies.

## Overview

`venue-context` reads market microstructure context for a Stellar asset pair:
best bid/ask, spread in basis points, depth at the best levels, and fetch
timestamp. It is useful for liquidity panels, "where it trades" displays, and
spread monitoring.

**D10 boundary:** venue data is context only. It must never be used as a
reference price, fair value, comparison baseline, or score input. The reference
price for any comparison comes from the authoritative source (CMC RWA API in
`wrapper-check`), never from the DEX.

Language discipline: "dispersion"/"spread"; never "arbitrage", "premium",
"discount", "mispriced".

## Install

```bash
pnpm add @stellar-wrappers/venue-context
```

Requires Node.js >= 22.

## Usage

```ts
import { fetchOrderbookTop } from "@stellar-wrappers/venue-context";

const top = await fetchOrderbookTop(
  { code: "USDC", issuer: "G...issuer..." },
  { code: "XLM", issuer: null }, // null issuer = native XLM
);

console.log(top.bestBid, top.bestAsk, top.spreadBps, top.bidDepth, top.askDepth);
```

`issuer: null` denotes native XLM. Missing sides return `null` rather than
throwing, so a thin book degrades gracefully.

Custom Horizon endpoint:

```ts
const top = await fetchOrderbookTop(base, counter, {
  baseUrl: "https://horizon-testnet.stellar.org",
});
```

## API reference

| Export | Kind | Description |
|---|---|---|
| `fetchOrderbookTop(base, counter, opts?)` | async | Horizon orderbook top-of-book. |
| `OrderbookTop` | type | `{ base, counter, bestBid, bestAsk, spreadBps, bidDepth, askDepth, fetchedAt }`. |
| `AssetRef` | type | `{ code, issuer: string \| null }`. |
| `HorizonOrderbookResponse` | type | Raw Horizon orderbook payload. |
| `VenueClientOptions` | type | `{ baseUrl?, fetchImpl? }`. |
| `VenueError` | class | Error thrown on HTTP/network failure (with optional `status`). |
| `stellarExpertUrl`, `stellarXUrl`, `lobstrUrl` | function | Explorer deep links. |

## Design notes

- **Read-only, server-side.** No secrets; errors are redacted.
- **Null, not throw.** Missing sides return `null` so a thin book degrades gracefully.
- **Spread.** `spreadBps = (ask - bid) / mid * 10000`, `mid = (bid + ask) / 2`.
- **Pure.** No `fetch` in domain mapping; config injected via options.
- **Context only (D10).** Never a price input, score input, or comparison baseline.

## Testing

```bash
pnpm install
pnpm typecheck     # tsc --noEmit
pnpm test          # vitest
pnpm build         # tsc
pnpm lint          # eslint (if configured)
```

Tests use mocked `fetchImpl`; no network or secrets required. Run the full gate
before declaring a change done:

```bash
pnpm typecheck && pnpm test && pnpm build
```

## CI

`.github/workflows/ci.yml` runs typecheck, tests (and build) on every push and
pull request.

## Layout

```
src/
  types.ts      domain types (AssetRef, OrderbookTop, ...)
  client.ts     Horizon HTTP client + top-of-book parse
  index.ts      public entry point
tests/          vitest unit tests (mocked fetch)
docs/           VENUE_CONTEXT.md (primer + D10 boundary)
```

Docs index: [`docs/VENUE_CONTEXT.md`](docs/VENUE_CONTEXT.md).

Organization docs site: <https://stellar-wrappers.github.io/>.

## Rules the code follows

- The browser never calls Horizon directly; all access is server-side.
- Wire types stay in client code; map to domain types at the boundary.
- No external source for an underlying price (decision D10); venue data is context only.
- Language: "dispersion"/"spread"; never "arbitrage"/"premium"/"discount"/"mispriced".
- No accounts, database, or composite scores (PRD "will not do").

## Disclaimer

Informational only. Not financial advice. Venue data reflects public Horizon
orderbook state at fetch time and changes continuously; it is not a quote or a
reference price.

## License

MIT
