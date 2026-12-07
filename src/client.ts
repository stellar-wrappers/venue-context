import type { AssetRef, HorizonOrderbookResponse, OrderbookTop } from "./types.js";

const DEFAULT_HORIZON = "https://horizon.stellar.org";
const TIMEOUT_MS = 10_000;

export interface VenueClientOptions {
  baseUrl?: string;
  fetchImpl?: typeof fetch;
}

export class VenueError extends Error {
  constructor(message: string, public readonly status?: number) {
    super(message);
    this.name = "VenueError";
  }
}

function assetParams(prefix: "selling" | "buying", a: AssetRef): string {
  if (a.issuer === null) {
    return `${prefix}_asset_type=native`;
  }
  return [
    `${prefix}_asset_type=credit_alphanum4`,
    `${prefix}_asset_code=${encodeURIComponent(a.code)}`,
    `${prefix}_asset_issuer=${encodeURIComponent(a.issuer)}`,
  ].join("&");
}

export async function fetchOrderbookTop(
  base: AssetRef,
  counter: AssetRef,
  opts: VenueClientOptions = {},
): Promise<OrderbookTop> {
  const f = opts.fetchImpl ?? fetch;
  const base_ = opts.baseUrl ?? DEFAULT_HORIZON;
  const url = `${base_}/order_book?${assetParams("selling", base)}&${assetParams("buying", counter)}&limit=1`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await f(url, { signal: controller.signal });
    if (!res.ok) throw new VenueError(`orderbook lookup failed (${res.status})`, res.status);
    const data = (await res.json()) as HorizonOrderbookResponse;
    const bid = data.bids?.[0];
    const ask = data.asks?.[0];
    const bestBid = bid ? Number(bid.price) : null;
    const bestAsk = ask ? Number(ask.price) : null;
    const mid =
      bestBid !== null && bestAsk !== null ? (bestBid + bestAsk) / 2 : null;
    const spreadBps =
      mid !== null && bestBid !== null && bestAsk !== null
        ? ((bestAsk - bestBid) / mid) * 10000
        : null;
    return {
      base,
      counter,
      bestBid,
      bestAsk,
      spreadBps,
      bidDepth: bid ? Number(bid.amount) : 0,
      askDepth: ask ? Number(ask.amount) : 0,
      fetchedAt: new Date().toISOString(),
    };
  } catch (err) {
    if (err instanceof VenueError) throw err;
    const msg = err instanceof Error ? err.message : "unknown error";
    throw new VenueError(msg);
  } finally {
    clearTimeout(timer);
  }
}
