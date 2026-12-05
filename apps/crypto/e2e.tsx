import "./e2e.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { I18nextProvider } from "react-i18next";
import { MemoryRouter } from "react-router-dom";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { CryptoDashboard } from "./pages/CryptoDashboard";
import { CurrencyProvider } from "./context/CurrencyContext";
import { PortfolioProvider } from "./context/PortfolioContext";
import { WatchlistProvider } from "./context/WatchlistContext";

const instance = i18n.createInstance();
void instance.use(initReactI18next).init({
  lng: "en",
  fallbackLng: "en",
  resources: { en: { translation: { "crypto.title": "Crypto Market Dashboard", "crypto.subtitle": "Live market overview", "crypto.sections.marketOverview": "Market Overview", "crypto.sections.topGainers": "Top Gainers", "crypto.sections.topLosers": "Top Losers", "crypto.sections.trending": "Trending", "crypto.sections.marketHeatmap": "Market Heatmap", "crypto.sections.heatmapSizeBy": "Size by market cap", "crypto.sections.heatmapColorBy": "Color by daily change", "crypto.sections.watchlist": "Watchlist", "crypto.sections.portfolio": "Portfolio", "crypto.sections.priceAlerts": "Price Alerts", "crypto.sections.news": "News", "crypto.sections.priceChart": "Price Chart", "crypto.sections.comparator": "Compare coins", "crypto.stats.marketCap": "Market Cap", "crypto.stats.volume24h": "24h Volume", "crypto.stats.btcDominance": "BTC Dominance", "crypto.stats.ethDominance": "ETH Dominance", "crypto.connectWallet": "Connect Wallet", "crypto.search": "Search", "crypto.noData": "No data", "crypto.loading": "Loading", "crypto.change24h": "24h Change", "crypto.price": "Price", "crypto.coin": "Coin", "crypto.selectCoin": "Select a coin", "crypto.addToWatchlist": "Add to watchlist", "crypto.remove": "Remove", "crypto.alerts": "Alerts", "crypto.createAlert": "Create Alert", "crypto.portfolio.empty": "Your portfolio is empty", "crypto.news": "Latest News", "crypto.compare": "Compare", "crypto.language": "Language" } }, es: { translation: { "crypto.title": "Panel de Mercado Crypto", "crypto.subtitle": "Resumen del mercado en directo", "crypto.sections.priceChart": "Gráfico de precio" } } },
});

const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
createRoot(document.getElementById("root")!).render(
  <I18nextProvider i18n={instance}>
    <QueryClientProvider client={client}>
      <CurrencyProvider><PortfolioProvider><WatchlistProvider>
        <MemoryRouter initialEntries={["/"]}><CryptoDashboard /></MemoryRouter>
      </WatchlistProvider></PortfolioProvider></CurrencyProvider>
    </QueryClientProvider>
  </I18nextProvider>,
);
