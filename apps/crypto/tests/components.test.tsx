import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CoinIcon } from "../components/CoinIcon";
import { WalletConnect } from "../components/WalletConnect";
import { WebSocketStatus } from "../components/WebSocketStatus";

const componentMocks = vi.hoisted(() => ({
  useCryptoPrice: vi.fn(),
  useCurrencyFormat: vi.fn(),
  useWatchlist: vi.fn(),
  useMarketData: vi.fn(),
  useMarketChart: vi.fn(),
  useTrendingCoins: vi.fn(),
  usePortfolio: vi.fn(),
  useWebSocketPrice: vi.fn(),
  toastSuccess: vi.fn(),
  treemapProps: vi.fn(),
  t: (key: string) => key,
}));

vi.mock("../hooks/useCryptoPrice", () => ({ useCryptoPrice: componentMocks.useCryptoPrice }));
vi.mock("../hooks/useCurrencyFormat", () => ({ useCurrencyFormat: componentMocks.useCurrencyFormat }));
vi.mock("../hooks/useMarketData", () => ({ useMarketData: componentMocks.useMarketData }));
vi.mock("../hooks/useMarketChart", () => ({ useMarketChart: componentMocks.useMarketChart }));
vi.mock("../hooks/useTrendingCoins", () => ({ useTrendingCoins: componentMocks.useTrendingCoins }));
vi.mock("../context/WatchlistContext", () => ({ useWatchlist: componentMocks.useWatchlist }));
vi.mock("../context/PortfolioContext", () => ({ usePortfolio: componentMocks.usePortfolio }));
vi.mock("../hooks/useWebSocketPrice", () => ({ useWebSocketPrice: componentMocks.useWebSocketPrice }));
vi.mock("sileo", () => ({ sileo: { success: componentMocks.toastSuccess } }));
vi.mock("react-i18next", () => ({ useTranslation: () => ({ t: componentMocks.t }) }));
vi.mock("recharts", async (importOriginal) => {
  const actual = await importOriginal<typeof import("recharts")>();
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    Treemap: (props: Record<string, unknown>) => {
      componentMocks.treemapProps(props);
      return <div data-testid="market-treemap" />;
    },
  };
});

import { CryptoComparator } from "../components/CryptoComparator";
import { MarketHeatmap } from "../components/MarketHeatmap";
import { MarketOverview } from "../components/MarketOverview";
import { NewsFeed } from "../components/NewsFeed";
import { TrendingCoins } from "../components/TrendingCoins";
import { WatchlistWidget } from "../components/WatchlistWidget";
import { TransactionModal } from "../components/TransactionModal";
import { PriceAlerts } from "../components/PriceAlerts";
import { PriceChart } from "../components/PriceChart";
import { CryptoTicker } from "../components/CryptoTicker";
import { PortfolioWidget } from "../components/PortfolioWidget";

const coins = [
  { id: "bitcoin", name: "Bitcoin", symbol: "btc", current_price: 100, price_change_percentage_24h: 2, market_cap: 1000, total_volume: 100, market_cap_rank: 1, image: "btc.png" },
  { id: "ethereum", name: "Ethereum", symbol: "eth", current_price: 50, price_change_percentage_24h: -1, market_cap: 500, total_volume: 50, market_cap_rank: 2, image: "eth.png" },
];

afterEach(() => {
  vi.useRealTimers();
  localStorage.clear();
  vi.restoreAllMocks();
});

function setMarketDefaults() {
  componentMocks.useCryptoPrice.mockReturnValue({ data: coins, isLoading: false });
  componentMocks.useCurrencyFormat.mockReturnValue({ formatCurrency: (value: number) => `€${value}`, formatLargeNumber: (value: number) => `L${value}` });
  componentMocks.useWatchlist.mockReturnValue({ watchlist: ["bitcoin"], isInWatchlist: () => false, addToWatchlist: vi.fn(), removeFromWatchlist: vi.fn() });
  componentMocks.useMarketData.mockReturnValue({ data: { data: { total_market_cap: { usd: 1000 }, total_volume: { usd: 100 }, market_cap_percentage: { btc: 60, eth: 20 }, market_cap_change_percentage_24h_usd: 1 } }, isLoading: false });
  componentMocks.useMarketChart.mockReturnValue({ data: { prices: [[1, 100]] }, isLoading: false });
  componentMocks.useTrendingCoins.mockReturnValue({ data: { coins: [{ item: { id: "bitcoin", name: "Bitcoin", symbol: "BTC", market_cap_rank: 1 } }] }, isLoading: false });
  componentMocks.usePortfolio.mockReturnValue({ holdings: [], totalInvested: 0, addTransaction: vi.fn() });
  componentMocks.useWebSocketPrice.mockReturnValue({ data: [], isConnected: false });
}

describe("market components", () => {
  it("submits simulated transactions and handles closed modal", () => {
    setMarketDefaults();
    const onSubmit = vi.fn();
    const onClose = vi.fn();
    const { rerender } = render(<TransactionModal isOpen={false} onClose={onClose} onSubmit={onSubmit} />);
    expect(screen.queryByText("Añadir Transacción")).not.toBeInTheDocument();
    rerender(<TransactionModal isOpen onClose={onClose} onSubmit={onSubmit} />);
    fireEvent.change(screen.getByLabelText("Cantidad"), { target: { value: "2" } });
    fireEvent.click(screen.getByRole("button", { name: "Confirmar Compra" }));
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ coinId: "bitcoin", type: "buy", amount: 2, pricePerCoin: 100 }));
    expect(onClose).toHaveBeenCalled();
    expect(componentMocks.toastSuccess).toHaveBeenCalled();
  });

  it("renders MarketHeatmap fallback and maps market values for the treemap", () => {
    componentMocks.useCryptoPrice.mockReturnValue({ data: undefined, isLoading: true });
    const { rerender } = render(<MarketHeatmap />);
    expect(document.querySelector(".animate-pulse")).toBeInTheDocument();

    setMarketDefaults();
    componentMocks.useCryptoPrice.mockReturnValue({ data: coins, isLoading: false });
    rerender(<MarketHeatmap />);
    expect(screen.getByText("crypto.sections.marketHeatmap")).toBeInTheDocument();
    expect(screen.getByTestId("market-treemap")).toBeInTheDocument();
    expect(componentMocks.treemapProps).toHaveBeenCalledWith(expect.objectContaining({
      data: [
        { name: "BTC", size: 1000, change: 2, price: 100 },
        { name: "ETH", size: 500, change: -1, price: 50 },
      ],
      dataKey: "size",
    }));
  });

  it("manages price alerts, request permission, trigger and persistence", () => {
    setMarketDefaults();
    const requestPermission = vi.fn();
    const notificationSpy = vi.fn();
    Object.defineProperty(globalThis, "Notification", { configurable: true, value: Object.assign(notificationSpy, { permission: "default", requestPermission }) });
    Object.defineProperty(globalThis.crypto, "randomUUID", { configurable: true, value: () => "alert-1" });
    const initial = render(<PriceAlerts />);
    expect(requestPermission).toHaveBeenCalled();
    fireEvent.click(screen.getByTitle("Habilitar Notificaciones"));
    fireEvent.change(screen.getByPlaceholderText("Precio Objetivo ($)"), { target: { value: "120" } });
    fireEvent.submit(screen.getByPlaceholderText("Precio Objetivo ($)").closest("form")!);
    expect(screen.getByText(/Subir de/)).toBeInTheDocument();
    expect(localStorage.getItem("crypto-alerts")).toContain("alert-1");
    fireEvent.click(screen.getByTitle("Desactivar"));
    fireEvent.click(screen.getAllByRole("button").at(-1)!);
    expect(screen.getByText("No tienes alertas activas")).toBeInTheDocument();
    initial.unmount();

    Object.defineProperty(globalThis, "Notification", { configurable: true, value: Object.assign(notificationSpy, { permission: "denied", requestPermission }) });
    const blocked = render(<PriceAlerts />);
    expect(screen.getByText(/Notificaciones bloqueadas/)).toBeInTheDocument();
    blocked.unmount();
  });

  it("renders chart data and changes timeframe, portfolio holdings and ticker favorites", () => {
    setMarketDefaults();
    componentMocks.usePortfolio.mockReturnValue({ holdings: [{ id: "bitcoin", amount: 1 }], totalInvested: 100, addTransaction: vi.fn() });
    render(<><PriceChart coinId="bitcoin" coinName="Bitcoin" currentPrice={100} priceChange24h={-2} /><PortfolioWidget /><CryptoTicker /></>);
    fireEvent.click(screen.getByRole("button", { name: "30D" }));
    expect(componentMocks.useMarketChart).toHaveBeenCalledWith("bitcoin", "30");
    expect(screen.getByText("bitcoin")).toBeInTheDocument();
    fireEvent.click(screen.getByTitle("Añadir Transacción"));
    expect(screen.getByText("Añadir Transacción")).toBeInTheDocument();
    expect(screen.getAllByText("BTC").length).toBeGreaterThan(0);
  });

  it("renders and compares market data and localized sections", () => {
    setMarketDefaults();
    render(<><CryptoComparator /><MarketOverview /><MarketHeatmap /><NewsFeed /><TrendingCoins /></>);
    expect(screen.getByText("Comparador de Criptos")).toBeInTheDocument();
    expect(screen.getByText("#1", { selector: ".text-center.font-bold" })).toBeInTheDocument();
    expect(screen.getByText("crypto.stats.marketCap")).toBeInTheDocument();
    expect(screen.getByText("crypto.sections.marketHeatmap")).toBeInTheDocument();
    expect(screen.getByText("Bitcoin supera los $100k en simulaciones de mercado global")).toBeInTheDocument();
    expect(screen.getByText("crypto.sections.trending")).toBeInTheDocument();
  });

  it("shows loading states and watchlist empty and populated states", () => {
    setMarketDefaults();
    componentMocks.useMarketData.mockReturnValue({ data: undefined, isLoading: true });
    componentMocks.useCryptoPrice.mockReturnValue({ data: undefined, isLoading: true });
    componentMocks.useTrendingCoins.mockReturnValue({ data: undefined, isLoading: true });
    const loading = render(<><MarketOverview /><MarketHeatmap /><TrendingCoins /></>);
    expect(document.querySelectorAll(".animate-pulse").length).toBeGreaterThan(0);
    loading.unmount();

    componentMocks.useWatchlist.mockReturnValue({ watchlist: [], isInWatchlist: () => false });
    const empty = render(<WatchlistWidget />);
    expect(screen.getByText("Añade criptos favoritas usando la estrella ⭐ en las listas para seguirlas aquí.")).toBeInTheDocument();
    empty.unmount();

    componentMocks.useCryptoPrice.mockReturnValue({ data: coins });
    componentMocks.useWatchlist.mockReturnValue({ watchlist: ["bitcoin", "unknown"] });
    render(<WatchlistWidget />);
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getByText("BTC")).toBeInTheDocument();
  });
});

describe("CoinIcon", () => {
  it("uses known ticker colors, renders the symbol initial, and accepts a custom size", () => {
    const { rerender } = render(<CoinIcon symbol="BTC" />);
    expect(screen.getByText("B")).toHaveStyle({ backgroundColor: "rgb(247, 147, 26)" });
    expect(screen.getByText("B")).toHaveClass("w-8", "h-8");

    rerender(<CoinIcon symbol="eth" size="w-12 h-12" />);
    expect(screen.getByText("E")).toHaveStyle({ backgroundColor: "rgb(98, 126, 234)" });
    expect(screen.getByText("E")).toHaveClass("w-12", "h-12");

    rerender(<CoinIcon symbol="unknown" />);
    expect(screen.getByText("U")).toHaveStyle({ backgroundColor: "rgb(102, 102, 102)" });
  });

  it("shows connection state labels for live and simulated feeds", () => {
    const { rerender } = render(<WebSocketStatus isConnected={false} />);
    expect(screen.getByText("Simulado")).toBeInTheDocument();
    rerender(<WebSocketStatus isConnected />);
    expect(screen.getByText("Live")).toBeInTheDocument();
  });

  it("connects, restores, copies, and disconnects the simulated wallet", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    vi.useFakeTimers();
    const { unmount } = render(<WalletConnect />);

    fireEvent.click(screen.getByRole("button", { name: "Conectar Wallet" }));
    expect(localStorage.getItem("wallet-address")).toBe("0x71C...9A21");
    expect(screen.getByText("Balance (ETH)")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Copiar Dirección" }));
    expect(writeText).toHaveBeenCalledWith("0x71C7656EC7ab88b098defB751B7401B5f6d89A21");
    expect(document.querySelector("svg.text-green-500")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(2000));
    expect(document.querySelector("svg.text-green-500")).not.toBeInTheDocument();
    unmount();

    vi.useRealTimers();
    localStorage.setItem("wallet-address", "0x-saved");
    const restored = render(<WalletConnect />);
    expect(await screen.findByText("0x-saved")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Desconectar" }));
    expect(localStorage.getItem("wallet-address")).toBeNull();
    expect(screen.getByRole("button", { name: "Conectar Wallet" })).toBeInTheDocument();
    restored.unmount();
  });
});
