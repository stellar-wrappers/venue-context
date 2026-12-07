# @stellar-wrappers/venue-context

Stellar venue context: top-of-book from the Stellar DEX orderbook for a given
asset pair. **Context only** — never used as a price input (see decision D10).

Part of the `stellar-wrappers` organization, consumed by `wrapper-check`.

## Install

```bash
pnpm add @stellar-wrappers/venue-context
```

## Usage

```ts
import { fetchOrderbookTop } from "@stellar-wrappers/venue-context";

const top = await fetchOrderbookTop(
  { code: "USDC", issuer: "G...issuer..." },
  { code: "XLM", issuer: null },
);

console.log(top.bestBid, top.bestAsk, top.spreadBps);
```

`issuer: null` denotes native XLM. Missing sides return `null` rather than
throwing, so a thin book degrades gracefully.

## API

- `fetchOrderbookTop(base, counter, opts?)` → `Promise<OrderbookTop>`
- `OrderbookTop`: `{ base, counter, bestBid, bestAsk, spreadBps, bidDepth, askDepth, fetchedAt }`
- `AssetRef`: `{ code, issuer: string | null }`
- `VenueClientOptions`: `{ baseUrl?, fetchImpl? }`
- `VenueError`: error thrown on HTTP / network failure

## Design notes

- Read-only, server-side. No secrets; errors are redacted.
- Returns `null` for missing sides rather than throwing, so a thin book degrades gracefully.
- `spreadBps` is `(ask - bid) / mid * 10000`.
- Venue data is **context only** (D10): never a price input, never a score input.

## Testing

```bash
pnpm test          # vitest
pnpm typecheck     # tsc --noEmit
pnpm build         # tsc
```

## Docs

See `docs/VENUE_CONTEXT.md` for the venue context primer and the D10 boundary.

## License

MIT
EOF