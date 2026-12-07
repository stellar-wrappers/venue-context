import { describe, expect, it, vi } from "vitest";
import { fetchOrderbookTop } from "../src/client.js";

describe("fetchOrderbookTop", () => {
  it("computes spread from best bid/ask", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        bids: [{ price: "1.00", amount: "10" }],
        asks: [{ price: "1.02", amount: "5" }],
      }),
    });
    const res = await fetchOrderbookTop(
      { code: "USDC", issuer: "G" + "A".repeat(55) },
      { code: "XLM", issuer: null },
      { fetchImpl: mockFetch as unknown as typeof fetch },
    );
    expect(res.bestBid).toBe(1);
    expect(res.bestAsk).toBe(1.02);
    expect(res.spreadBps).toBeCloseTo(((1.02 - 1) / 1.01) * 10000, 5);
    expect(res.bidDepth).toBe(10);
    expect(res.askDepth).toBe(5);
  });

  it("returns nulls when book is empty", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    });
    const res = await fetchOrderbookTop(
      { code: "USDC", issuer: "G" + "A".repeat(55) },
      { code: "XLM", issuer: null },
      { fetchImpl: mockFetch as unknown as typeof fetch },
    );
    expect(res.bestBid).toBeNull();
    expect(res.bestAsk).toBeNull();
    expect(res.spreadBps).toBeNull();
  });
});
