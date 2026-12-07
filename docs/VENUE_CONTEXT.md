# Venue context primer

This document explains the role of `venue-context` in the `stellar-wrappers`
ecosystem and the boundary that governs its use (decision D10).

## 1. What venue context is

`venue-context` reads **top-of-book** from the Stellar DEX orderbook for a
given asset pair (base / counter). It returns:

- best bid / best ask
- spread in basis points
- depth at the best levels
- fetch timestamp

This is *market microstructure context*: where and how a wrapper trades. It is
useful for understanding liquidity and dispersion across venues.

## 2. The D10 boundary (read this)

**Venue data is context only. It must never be used as a price input.**

Concretely:

- Do **not** use `bestBid`, `bestAsk`, or any derived mid-price as a
  reference price, fair value, or comparison baseline.
- Do **not** feed venue prices into a score, ranking, or "mispricing" metric.
- Do **not** compare a wrapper's market price against venue prices to imply
  the wrapper is "cheap" or "expensive".

Venue data may be used for: liquidity panels, "where it trades" displays,
spread monitoring, and execution-quality context. The reference price for any
comparison comes from the authoritative source (CMC RWA API in `wrapper-check`),
never from the DEX.

Language discipline: use "dispersion"/"spread". Never "arbitrage", "premium",
"discount", "mispriced". Never claim comparison to the underlying asset.

## 3. Asset references

`AssetRef` identifies an asset on Stellar:

- `issuer: null` → native XLM.
- `issuer: "G..."` → a classic credit asset `(code, issuer)`.

The same code can be issued by many anchors; always pair code with issuer.

## 4. Top-of-book semantics

`fetchOrderbookTop(base, counter)` queries Horizon's `/order_book` endpoint
with `limit=1` for each side and computes:

```
spreadBps = (bestAsk - bestBid) / mid * 10000   (mid = (bid+ask)/2)
```

When the book is empty on a side, the corresponding field is `null` and depth
is `0`. The function never throws on a thin book; it returns nulls.

## 5. Error handling and redaction

HTTP errors are redacted (no secret/token/key/password leakage). Retry and
rate-limit handling mirrors `asset-identity`.

## 6. Further reading

- Horizon orderbook API: https://developers.stellar.org/api/horizon/resources/order-books
- Wrapper Check methodology (D10): see the `wrapper-check` repository
