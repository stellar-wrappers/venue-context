# @stellar-wrappers/venue-context

Stellar venue context: top-of-book from the Stellar DEX orderbook for a given
asset pair. **Context only** — never used as a price input (see decision D10).

Part of the `stellar-wrappers` organization, consumed by `wrapper-check`.

## Design notes

- Read-only, server-side. No secrets; errors are redacted.
- Returns `null` for missing sides rather than throwing, so a thin book degrades gracefully.
- `spreadBps` is `(ask - bid) / mid * 10000`.

## License

MIT
EOF