import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  setCurrency: vi.fn(),
  changeLanguage: vi.fn(),
  useCryptoPrice: vi.fn(),
  useWebSocketPrice: vi.fn(),
  t: (key: string) => key,
}));

vi.mock("react-i18next", () => ({ useTranslation: () => ({ t: mocks.t, i18n: { language: "es", changeLanguage: mocks.changeLanguage } }) }));
vi.mock("../context/CurrencyContext", () => ({ useCurrency: () => ({ currency: "EUR", setCurrency: mocks.setCurrency, currencySymbol: "€" }) }));
vi.mock("../hooks/useCryptoPrice", () => ({ useCryptoPrice: mocks.useCryptoPrice }));
vi.mock("../hooks/useWebSocketPrice", () => ({ useWebSocketPrice: mocks.useWebSocketPrice }));
vi.mock("@/components/common/SEO", () => ({ Seo: () => null }));
vi.mock("../components/CryptoTicker", () => ({ CryptoTicker: () => <div>ticker</div> }));
vi.mock("../components/PriceChart", () => ({ PriceChart: ({ coinName }: { coinName: string }) => <div>chart:{coinName}</div> }));
vi.mock("../components/PortfolioWidget", () => ({ PortfolioWidget: () => <div>portfolio</div> }));
vi.mock("../components/WatchlistWidget", () => ({ WatchlistWidget: () => <div>watchlist</div> }));
vi.mock("../components/TopGainers", () => ({ TopGainers: () => <div>gainers</div> }));
vi.mock("../components/TopLosers", () => ({ TopLosers: () => <div>losers</div> }));
vi.mock("../components/TrendingCoins", () => ({ TrendingCoins: () => <div>trending</div> }));
vi.mock("../components/CryptoComparator", () => ({ CryptoComparator: () => <div>comparator</div> }));
vi.mock("../components/PriceAlerts", () => ({ PriceAlerts: () => <div>alerts</div> }));
vi.mock("../components/MarketHeatmap", () => ({ MarketHeatmap: () => <div>heatmap</div> }));
vi.mock("../components/NewsFeed", () => ({ NewsFeed: () => <div>news</div> }));
vi.mock("../components/WalletConnect", () => ({ WalletConnect: () => <div>wallet</div> }));
vi.mock("../components/WebSocketStatus", () => ({ WebSocketStatus: ({ isConnected }: { isConnected: boolean }) => <div>status:{String(isConnected)}</div> }));

import { CryptoDashboard } from "../pages/CryptoDashboard";

afterEach(() => vi.clearAllMocks());

describe("CryptoDashboard", () => {
  it("renders fallback data and changes currency and language", () => {
    mocks.useCryptoPrice.mockReturnValue({ data: [{ id: "bitcoin", name: "Bitcoin", current_price: 100, price_change_percentage_24h: 1 }] });
    mocks.useWebSocketPrice.mockReturnValue({ data: [], isConnected: false });
    render(<MemoryRouter><CryptoDashboard /></MemoryRouter>);
    expect(screen.getByText("chart:Bitcoin")).toBeInTheDocument();
    expect(screen.getByText("Datos Simulados")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /EUR/ }));
    fireEvent.click(screen.getByRole("button", { name: "$ USD" }));
    expect(mocks.setCurrency).toHaveBeenCalledWith("USD");
    fireEvent.click(screen.getByRole("button", { name: /ES/ }));
    fireEvent.click(screen.getByRole("button", { name: /English/ }));
    expect(mocks.changeLanguage).toHaveBeenCalledWith("en");
  });

  it("handles empty fallback data without rendering the chart", () => {
    mocks.useCryptoPrice.mockReturnValue({ data: undefined });
    mocks.useWebSocketPrice.mockReturnValue({ data: [], isConnected: false });
    render(<MemoryRouter><CryptoDashboard /></MemoryRouter>);
    expect(screen.queryByText(/chart:/)).not.toBeInTheDocument();
    expect(screen.getByText("status:false")).toBeInTheDocument();
  });
});
