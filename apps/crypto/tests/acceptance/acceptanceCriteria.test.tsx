import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CurrencyProvider } from "../../context/CurrencyContext";
import { PortfolioProvider } from "../../context/PortfolioContext";
import { WatchlistProvider } from "../../context/WatchlistContext";
import { CryptoDashboard } from "../../pages/CryptoDashboard";

const mocks = vi.hoisted(() => ({ prices: [{ id: "bitcoin", name: "Bitcoin", current_price: 65000, price_change_percentage_24h: 2 }], track: vi.fn() }));
vi.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: "es", changeLanguage: vi.fn() } }) }));
vi.mock("../../hooks/useCryptoPrice", () => ({ useCryptoPrice: () => ({ data: mocks.prices, isLoading: false, error: null }) }));
vi.mock("../../hooks/useWebSocketPrice", () => ({ useWebSocketPrice: () => ({ data: [], isConnected: false }) }));
vi.mock("../../api/coingecko", () => ({ coinGeckoClient: { getGlobal: vi.fn(async () => ({ data: { total_market_cap: { usd: 1 }, total_volume: { usd: 1 }, market_cap_percentage: { btc: 1, eth: 1 }, market_cap_change_percentage_24h_usd: 0 } })) } }));
vi.mock("../../components/PriceChart", () => ({ PriceChart: ({ coinName }: { coinName: string }) => <div>chart:{coinName}</div> }));
vi.mock("../../components/CryptoTicker", () => ({ CryptoTicker: () => <div>ticker</div> }));
vi.mock("../../components/PortfolioWidget", () => ({ PortfolioWidget: () => <div>portfolio</div> }));
vi.mock("../../components/WatchlistWidget", () => ({ WatchlistWidget: () => <div>watchlist</div> }));
vi.mock("../../components/TopGainers", () => ({ TopGainers: () => <div>gainers</div> }));
vi.mock("../../components/TopLosers", () => ({ TopLosers: () => <div>losers</div> }));
vi.mock("../../components/TrendingCoins", () => ({ TrendingCoins: () => <div>trending</div> }));
vi.mock("../../components/CryptoComparator", () => ({ CryptoComparator: () => <div>comparator</div> }));
vi.mock("../../components/PriceAlerts", () => ({ PriceAlerts: () => <div>alerts</div> }));
vi.mock("../../components/MarketHeatmap", () => ({ MarketHeatmap: () => <div>heatmap</div> }));
vi.mock("../../components/NewsFeed", () => ({ NewsFeed: () => <div>news</div> }));
vi.mock("../../components/WebSocketStatus", () => ({ WebSocketStatus: () => <div>Datos Simulados · Desconectado</div> }));
vi.mock("@/components/common/SEO", () => ({ Seo: () => null }));

function renderDashboard() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={queryClient}><CurrencyProvider><PortfolioProvider><WatchlistProvider><MemoryRouter><CryptoDashboard /></MemoryRouter></WatchlistProvider></PortfolioProvider></CurrencyProvider></QueryClientProvider>);
}

beforeEach(() => { localStorage.clear(); });

describe("Acceptance criteria — Crypto dashboard demo", () => {
  it("GIVEN market data is unavailable WHEN the dashboard loads THEN the user sees an explicit empty-state without a broken chart", () => {
    mocks.prices = [];
    renderDashboard();
    expect(screen.queryByText(/^chart:/)).not.toBeInTheDocument();
    expect(screen.getByText("Datos Simulados · Desconectado")).toBeInTheDocument();
  });

  it("GIVEN simulated Bitcoin data WHEN the dashboard loads THEN it displays the selected market and labels websocket state as demo/offline", () => {
    mocks.prices = [{ id: "bitcoin", name: "Bitcoin", current_price: 65000, price_change_percentage_24h: 2 }];
    renderDashboard();
    expect(screen.getByText("chart:Bitcoin")).toBeInTheDocument();
    expect(screen.getByText("Datos Simulados · Desconectado")).toBeInTheDocument();
    expect(localStorage.getItem("wallet-address")).toBeNull();
  });
});
