import "@testing-library/jest-dom";
import { act, render, renderHook, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CurrencyProvider, useCurrency } from "../context/CurrencyContext";
import { PortfolioProvider, usePortfolio } from "../context/PortfolioContext";
import { useWatchlist, WatchlistProvider } from "../context/WatchlistContext";

function CurrencyProbe() {
  const { currency, setCurrency, currencySymbol, currencyLocale } = useCurrency();
  return (
    <div>
      <span data-testid="curr">{currency}</span>
      <span data-testid="sym">{currencySymbol}</span>
      <span data-testid="loc">{currencyLocale}</span>
      <button type="button" onClick={() => setCurrency("USD")}>
        usd
      </button>
      <button type="button" onClick={() => setCurrency("GBP")}>
        gbp
      </button>
    </div>
  );
}

function WatchlistProbe() {
  const { watchlist, addToWatchlist, removeFromWatchlist, isInWatchlist } =
    useWatchlist();
  return (
    <div>
      <span data-testid="wl">{watchlist.join(",")}</span>
      <span data-testid="has-ada">{String(isInWatchlist("cardano"))}</span>
      <button type="button" onClick={() => addToWatchlist("cardano")}>
        add-ada
      </button>
      <button type="button" onClick={() => addToWatchlist("bitcoin")}>
        add-btc
      </button>
      <button type="button" onClick={() => removeFromWatchlist("solana")}>
        rm-sol
      </button>
    </div>
  );
}

function PortfolioProbe() {
  const { transactions, holdings, addTransaction, removeTransaction, getHolding, totalInvested } = usePortfolio();
  return (
    <div>
      <output data-testid="transactions">{transactions.length}</output>
      <output data-testid="holdings">{holdings.map((holding) => `${holding.id}:${holding.amount}:${holding.avgBuyPrice}`).join(",")}</output>
      <output data-testid="invested">{totalInvested}</output>
      <output data-testid="bitcoin">{getHolding("bitcoin")?.amount ?? "missing"}</output>
      <button onClick={() => addTransaction({ coinId: "solana", type: "buy", amount: 2, pricePerCoin: 10, date: "2025-01-01" })}>buy</button>
      <button onClick={() => addTransaction({ coinId: "solana", type: "buy", amount: 2, pricePerCoin: 20, date: "2025-01-02" })}>buy-more</button>
      <button onClick={() => addTransaction({ coinId: "solana", type: "sell", amount: 8, pricePerCoin: 15, date: "2025-01-03" })}>sell</button>
      <button onClick={() => removeTransaction("1")}>remove</button>
    </div>
  );
}

describe("Crypto Contexts — CurrencyContext & WatchlistContext", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("CurrencyProvider throws outside provider, restores from localStorage, and updates", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<CurrencyProbe />)).toThrow(
      "useCurrency must be used within a CurrencyProvider",
    );
    spy.mockRestore();

    localStorage.setItem("crypto-currency", "USD");
    render(
      <CurrencyProvider>
        <CurrencyProbe />
      </CurrencyProvider>,
    );
    expect(screen.getByTestId("curr").textContent).toBe("USD");
    expect(screen.getByTestId("sym").textContent).toBe("$");

    act(() => {
      screen.getByText("gbp").click();
    });
    expect(screen.getByTestId("curr").textContent).toBe("GBP");
    expect(screen.getByTestId("sym").textContent).toBe("£");
    expect(localStorage.getItem("crypto-currency")).toBe("GBP");
  });

  it("rejects context hooks outside their providers and ignores an unsupported saved currency", () => {
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => renderHook(() => useCurrency())).toThrow(
      "useCurrency must be used within a CurrencyProvider",
    );
    expect(() => renderHook(() => useWatchlist())).toThrow(
      "useWatchlist must be used within a WatchlistProvider",
    );
    expect(() => renderHook(() => usePortfolio())).toThrow(
      "usePortfolio must be used within a PortfolioProvider",
    );
    errSpy.mockRestore();

    localStorage.setItem("crypto-currency", "JPY");
    render(
      <CurrencyProvider>
        <CurrencyProbe />
      </CurrencyProvider>,
    );
    expect(screen.getByTestId("curr").textContent).toBe("EUR");
  });

  it("WatchlistProvider handles defaults, add/duplicate/remove, and corrupt localStorage", () => {
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    localStorage.setItem("crypto-watchlist", "{bad-json");
    const { unmount: unmountBad } = render(
      <WatchlistProvider>
        <WatchlistProbe />
      </WatchlistProvider>,
    );
    expect(errSpy).toHaveBeenCalled();
    errSpy.mockRestore();
    unmountBad();

    localStorage.clear();
    const { unmount } = render(
      <WatchlistProvider>
        <WatchlistProbe />
      </WatchlistProvider>,
    );
    expect(screen.getByTestId("wl").textContent).toContain("bitcoin");

    act(() => {
      screen.getByText("add-ada").click();
      screen.getByText("add-btc").click();
      screen.getByText("rm-sol").click();
    });
    expect(screen.getByTestId("has-ada").textContent).toBe("true");
    expect(screen.getByTestId("wl").textContent).not.toContain("solana");
    unmount();
  });

  it("PortfolioProvider loads seed data, calculates weighted holdings, sells, and removes transactions", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const { unmount } = render(
      <PortfolioProvider>
        <PortfolioProbe />
      </PortfolioProvider>,
    );
    expect(screen.getByTestId("transactions").textContent).toBe("2");
    expect(screen.getByTestId("invested").textContent).toBe("47500");
    expect(screen.getByTestId("bitcoin").textContent).toBe("0.5");

    act(() => {
      screen.getByText("buy").click();
      screen.getByText("buy-more").click();
    });
    expect(screen.getByTestId("holdings").textContent).toContain("solana:4:15");

    act(() => screen.getByText("sell").click());
    expect(screen.getByTestId("holdings").textContent).not.toContain("solana");

    act(() => screen.getByText("remove").click());
    expect(screen.getByTestId("bitcoin").textContent).toBe("missing");
    expect(localStorage.getItem("crypto-portfolio-v2")).toContain('"coinId":"ethereum"');
    unmount();

    localStorage.setItem("crypto-portfolio-v2", "not-json");
    render(
      <PortfolioProvider>
        <PortfolioProbe />
      </PortfolioProvider>,
    );
    expect(spy).toHaveBeenCalledWith("Portfolio parse error", expect.any(SyntaxError));
    expect(screen.getByTestId("transactions").textContent).toBe("0");
    spy.mockRestore();
  });
});
