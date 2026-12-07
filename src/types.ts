// Stellar venue context types.
// Top-of-book from the Stellar DEX. Context only — never used as a price input
// (see decision D10 in the Wrapper Check architecture).

export interface AssetRef {
  code: string;
  issuer: string | null; // null for native XLM
}

export interface OrderbookTop {
  base: AssetRef;
  counter: AssetRef;
  bestBid: number | null; // price of highest bid
  bestAsk: number | null; // price of lowest ask
  spreadBps: number | null; // (ask-bid)/mid * 10000
  bidDepth: number; // base amount at best bid
  askDepth: number; // base amount at best ask
  fetchedAt: string; // ISO timestamp
}

export interface HorizonOrderbookResponse {
  bids?: { price: string; amount: string }[];
  asks?: { price: string; amount: string }[];
}
