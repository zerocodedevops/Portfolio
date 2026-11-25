import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  price: { data: null as unknown, isLoading: true },
  isInWatchlist: vi.fn<(id: string) => boolean>(),
  addToWatchlist: vi.fn<(id: string) => void>(),
  removeFromWatchlist: vi.fn<(id: string) => void>(),
  formatCurrency: vi.fn((value: number) => `€${value}`),
}));

vi.mock("../hooks/useCryptoPrice", () => ({
  useCryptoPrice: () => mocks.price,
}));
vi.mock("../hooks/useCurrencyFormat", () => ({
  useCurrencyFormat: () => ({ formatCurrency: mocks.formatCurrency }),
}));
vi.mock("../context/WatchlistContext", () => ({
  useWatchlist: () => ({
    isInWatchlist: mocks.isInWatchlist,
    addToWatchlist: mocks.addToWatchlist,
    removeFromWatchlist: mocks.removeFromWatchlist,
  }),
}));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

import { TopGainers } from "../components/TopGainers";
import { TopLosers } from "../components/TopLosers";

function makeCoins(changes: number[]) {
  return changes.map((change, index) => ({
    id: `coin-${index}`,
    symbol: `c${index}`,
    name: `Coin ${index}`,
    current_price: 100 + index,
    price_change_percentage_24h: change,
  }));
}

beforeEach(() => {
  mocks.price = { data: null, isLoading: true };
  mocks.isInWatchlist.mockReset().mockReturnValue(false);
  mocks.addToWatchlist.mockReset();
  mocks.removeFromWatchlist.mockReset();
  mocks.formatCurrency.mockClear();
});

describe("top crypto movement panels", () => {
  it("shows loading skeletons while requests are pending or data is absent", () => {
    const { rerender } = render(<TopGainers />);
    expect(document.querySelector(".animate-pulse")).toBeInTheDocument();
    mocks.price = { data: null, isLoading: false };
    rerender(<TopGainers />);
    expect(document.querySelector(".animate-pulse")).toBeInTheDocument();

    mocks.price = { data: null, isLoading: true };
    rerender(<TopLosers />);
    expect(document.querySelector(".animate-pulse")).toBeInTheDocument();
    mocks.price = { data: null, isLoading: false };
    rerender(<TopLosers />);
    expect(document.querySelector(".animate-pulse")).toBeInTheDocument();
  });

  it("sorts and limits gainers, excludes non-positive coins, and toggles favorites", () => {
    mocks.price = { data: makeCoins([6, 5, 4, 3, 2, 1, 0, -1]), isLoading: false };
    const { rerender } = render(<TopGainers />);
    expect(screen.getByRole("heading", { name: "crypto.sections.topGainers" })).toBeInTheDocument();
    expect(screen.getByText("Coin 0")).toBeInTheDocument();
    expect(screen.getByText("Coin 4")).toBeInTheDocument();
    expect(screen.queryByText("Coin 5")).not.toBeInTheDocument();
    expect(screen.queryByText("Coin 6")).not.toBeInTheDocument();
    expect(screen.getByText("+6.00%")).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button")[0]);
    expect(mocks.addToWatchlist).toHaveBeenCalledWith("coin-0");
    mocks.isInWatchlist.mockImplementation((id) => id === "coin-0");
    rerender(<TopGainers />);
    fireEvent.click(screen.getAllByRole("button")[0]);
    expect(mocks.removeFromWatchlist).toHaveBeenCalledWith("coin-0");
    expect(mocks.formatCurrency).toHaveBeenCalledWith(100);
  });

  it("sorts and limits losers, excludes non-negative coins, and toggles favorites", () => {
    mocks.price = { data: makeCoins([-6, -5, -4, -3, -2, -1, 0, 1]), isLoading: false };
    const { rerender } = render(<TopLosers />);
    expect(screen.getByRole("heading", { name: "crypto.sections.topLosers" })).toBeInTheDocument();
    expect(screen.getByText("Coin 0")).toBeInTheDocument();
    expect(screen.getByText("Coin 4")).toBeInTheDocument();
    expect(screen.queryByText("Coin 5")).not.toBeInTheDocument();
    expect(screen.queryByText("Coin 6")).not.toBeInTheDocument();
    expect(screen.getByText("-6.00%")).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button")[0]);
    expect(mocks.addToWatchlist).toHaveBeenCalledWith("coin-0");
    mocks.isInWatchlist.mockImplementation((id) => id === "coin-0");
    rerender(<TopLosers />);
    fireEvent.click(screen.getAllByRole("button")[0]);
    expect(mocks.removeFromWatchlist).toHaveBeenCalledWith("coin-0");
    expect(mocks.formatCurrency).toHaveBeenCalledWith(100);
  });
});
