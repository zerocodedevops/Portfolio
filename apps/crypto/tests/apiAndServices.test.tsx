import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useNavigate } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { coinGeckoClient } from "../api/coingecko";
import { analytics, usePageTracking } from "../services/analytics";

function PageTrackerProbe() {
  usePageTracking();
  return null;
}

function NavigateToSecondPage() {
  const navigate = useNavigate();
  return <button onClick={() => navigate("/second")}>Go to second page</button>;
}

describe("Crypto API & Services", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("coingeckoClient.getMarkets returns parsed JSON and throws on !response.ok", async () => {
    const mockFetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => [{ id: "bitcoin", current_price: 50000 }],
    });
    vi.stubGlobal("fetch", mockFetch);

    const markets = await coinGeckoClient.getMarkets({ per_page: 5 });
    expect(markets).toHaveLength(1);
    expect(markets[0].id).toBe("bitcoin");

    mockFetch.mockResolvedValueOnce({
      ok: false,
      statusText: "Too Many Requests",
    });
    await expect(coinGeckoClient.getMarkets()).rejects.toThrow(
      "CoinGecko API Error: Too Many Requests",
    );
  });

  it("builds the expected endpoints for the remaining CoinGecko methods", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    });
    vi.stubGlobal("fetch", mockFetch);

    await coinGeckoClient.getGlobal();
    await coinGeckoClient.getTrending();
    await coinGeckoClient.getCoin("bitcoin", { market_data: false });
    await coinGeckoClient.getMarketChart("ethereum", { days: 30 });
    await coinGeckoClient.getSimplePrice(["bitcoin", "ethereum"], { vs_currencies: "usd" });
    await coinGeckoClient.getOHLC("solana", { days: 14 });

    const requestedUrls = mockFetch.mock.calls.map(([url]) => String(url));
    expect(requestedUrls).toEqual([
      "https://api.coingecko.com/api/v3/global",
      "https://api.coingecko.com/api/v3/search/trending",
      expect.stringContaining("/coins/bitcoin?"),
      expect.stringContaining("/coins/ethereum/market_chart?"),
      expect.stringContaining("/simple/price?"),
      expect.stringContaining("/coins/solana/ohlc?"),
    ]);
    expect(requestedUrls[2]).toContain("market_data=false");
    expect(requestedUrls[3]).toContain("days=30");
    expect(requestedUrls[4]).toContain("ids=bitcoin%2Cethereum");
    expect(requestedUrls[4]).toContain("vs_currencies=usd");
    expect(requestedUrls[5]).toContain("days=14");
  });

  it("rewrites endpoints to the serverless API when real API mode is enabled", async () => {
    vi.stubEnv("VITE_USE_REAL_API", "true");
    vi.resetModules();
    const { coinGeckoClient: serverlessClient } = await import("../api/coingecko");
    const mockFetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
    vi.stubGlobal("fetch", mockFetch);

    await serverlessClient.getMarkets({ per_page: 1 });
    await serverlessClient.getTrending();
    await serverlessClient.getCoin("bitcoin");

    const requestedUrls = mockFetch.mock.calls.map(([url]) => String(url));
    expect(requestedUrls[0]).toContain("/api/crypto/markets?");
    expect(requestedUrls[1]).toBe("/api/crypto/trending");
    expect(requestedUrls[2]).toContain("/api/crypto/chart/bitcoin?");
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("tracks event data and page views when the route changes", async () => {
    const trackPageView = vi.spyOn(analytics, "trackPageView");
    const trackEvent = vi.spyOn(analytics, "trackEvent");
    analytics.trackEvent("buy_click", { coin: "btc" });
    analytics.trackPageView("/proyectos/crypto");

    render(
      <MemoryRouter initialEntries={["/first"]}>
        <PageTrackerProbe />
        <Routes>
          <Route path="/first" element={<NavigateToSecondPage />} />
          <Route path="/second" element={<div>Second page active</div>} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByRole("button", { name: "Go to second page" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Go to second page" }));
    expect(await screen.findByText("Second page active")).toBeInTheDocument();
    expect(trackEvent).toHaveBeenCalledWith("buy_click", { coin: "btc" });
    expect(trackPageView).toHaveBeenCalledWith("/proyectos/crypto");
    expect(trackPageView).toHaveBeenCalledWith("/first");
    expect(trackPageView).toHaveBeenCalledWith("/second");
  });

});
