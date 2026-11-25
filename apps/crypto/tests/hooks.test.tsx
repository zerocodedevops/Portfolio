import { act, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { coinGeckoClient } from "../api/coingecko";
import { CurrencyProvider, useCurrency } from "../context/CurrencyContext";
import { useCryptoPrice } from "../hooks/useCryptoPrice";
import { useCurrencyFormat } from "../hooks/useCurrencyFormat";
import { useMarketChart } from "../hooks/useMarketChart";
import { useMarketData } from "../hooks/useMarketData";
import { useTrendingCoins } from "../hooks/useTrendingCoins";
import { analytics } from "../services/analytics";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
});

function CurrencyProbe() {
  const { setCurrency } = useCurrency();
  const { formatCurrency, formatLargeNumber } = useCurrencyFormat();

  return (
    <div>
      <output data-testid="currency">{formatCurrency(100)}</output>
      <output data-testid="large">{formatLargeNumber(1_000_000)}</output>
      <output data-testid="null-currency">{formatCurrency(null)}</output>
      <output data-testid="null-large">{formatLargeNumber(null)}</output>
      <button onClick={() => setCurrency("USD")}>USD</button>
      <button onClick={() => setCurrency("GBP")}>GBP</button>
    </div>
  );
}

describe("crypto hooks", () => {
  it("formats values using each supported currency and handles nullish values", () => {
    render(
      <CurrencyProvider>
        <CurrencyProbe />
      </CurrencyProvider>,
    );

    expect(screen.getByTestId("currency").textContent).toContain("100,00");
    expect(screen.getByTestId("large").textContent).toBe("1.00 M€");
    expect(screen.getByTestId("null-currency").textContent).toBe("0,00 €");
    expect(screen.getByTestId("null-large").textContent).toBe("0 €");

    act(() => screen.getByText("USD").click());
    expect(screen.getByTestId("currency").textContent).toContain("105.00");
    expect(screen.getByTestId("large").textContent).toBe("1.05 M$");

    act(() => screen.getByText("GBP").click());
    expect(screen.getByTestId("currency").textContent).toContain("83.00");
    expect(screen.getByTestId("large").textContent).toBe("830.00 K£");
  });

  it("loads crypto prices, reuses a fresh cache entry, and handles HTTP errors", async () => {
    const coins = [{ id: "test-coin", current_price: 10 }];
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => coins,
    });
    vi.stubGlobal("fetch", fetchMock);
    const track = vi.spyOn(analytics, "trackEvent").mockImplementation(() => {});

    const first = render(<PriceProbe perPage={991} />);
    expect(await screen.findByText("loaded:1" )).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith("fetch_prices_success");
    first.unmount();

    const cached = render(<PriceProbe perPage={991} />);
    expect(await screen.findByText("loaded:1")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    cached.unmount();

    fetchMock.mockResolvedValueOnce({ ok: false, statusText: "Unavailable" });
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const failed = render(<PriceProbe perPage={992} />);
    expect(await screen.findByText("error:Failed to load prices")).toBeInTheDocument();
    expect(error).toHaveBeenCalled();
    expect(track).toHaveBeenCalledWith("fetch_prices_error", expect.any(Object));
    failed.unmount();
  });

  it("queries market chart, global market, and trending data through React Query", async () => {
    const chart = { prices: [], market_caps: [], total_volumes: [] };
    const global = { data: { active_cryptocurrencies: 1 } };
    const trending = { coins: [] };
    vi.spyOn(coinGeckoClient, "getMarketChart").mockResolvedValue(chart as never);
    vi.spyOn(coinGeckoClient, "getGlobal").mockResolvedValue(global as never);
    vi.spyOn(coinGeckoClient, "getTrending").mockResolvedValue(trending as never);

    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, gcTime: 0 } },
    });
    render(
      <QueryClientProvider client={client}>
        <QueryProbe />
      </QueryClientProvider>,
    );

    expect(await screen.findByText("chart:loaded")).toBeInTheDocument();
    expect(await screen.findByText("market:loaded")).toBeInTheDocument();
    expect(await screen.findByText("trending:loaded")).toBeInTheDocument();
    expect(coinGeckoClient.getMarketChart).toHaveBeenCalledWith("bitcoin", { days: 30 });
    client.clear();
  });

  it("keeps the market chart query disabled when no coin is selected", async () => {
    const request = vi.spyOn(coinGeckoClient, "getMarketChart");
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <DisabledChartProbe />
      </QueryClientProvider>,
    );
    await waitFor(() => expect(request).not.toHaveBeenCalled());
    expect(screen.getByText("chart:idle")).toBeInTheDocument();
    client.clear();
  });

  it("logs analytics events and page views in development mode", async () => {
    vi.stubEnv("MODE", "development");
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    analytics.trackEvent("test-event", { source: "unit" });
    analytics.trackEvent("empty-event");
    analytics.trackPageView("/crypto");
    expect(log).toHaveBeenCalledWith("[Analytics] test-event", { source: "unit" });
    expect(log).toHaveBeenCalledWith("[Analytics] empty-event", "");
    expect(log).toHaveBeenCalledWith("[Analytics] Page View: /crypto");
  });
});

function PriceProbe({ perPage }: { perPage: number }) {
  const { data, error, isLoading } = useCryptoPrice({ per_page: perPage });
  if (isLoading) return <output>loading</output>;
  if (error) return <output>error:{error}</output>;
  return <output>loaded:{data?.length ?? 0}</output>;
}

function QueryProbe() {
  const chart = useMarketChart("bitcoin", 30);
  const market = useMarketData();
  const trending = useTrendingCoins();
  return (
    <>
      <output>chart:{chart.isSuccess ? "loaded" : "loading"}</output>
      <output>market:{market.isSuccess ? "loaded" : "loading"}</output>
      <output>trending:{trending.isSuccess ? "loaded" : "loading"}</output>
    </>
  );
}

function DisabledChartProbe() {
  const chart = useMarketChart("");
  return <output>chart:{chart.fetchStatus === "idle" ? "idle" : "fetching"}</output>;
}
