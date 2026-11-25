import "@testing-library/jest-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cryptoKeyframes, cryptoTheme } from "../utils/cryptoTheme";
import {
  formatCompactNumber,
  formatCurrency,
  formatDate,
  formatLargeNumber,
  formatPercentage,
  formatPriceChange,
  formatRelativeTime,
  truncateAddress,
} from "../utils/formatters";
import {
  BINANCE_TO_COINGECKO,
  COINGECKO_TO_BINANCE,
  getBinanceSymbol,
  getCoinGeckoId,
} from "../utils/symbolMapping";

afterEach(() => {
  vi.useRealTimers();
});

describe("Crypto utils — symbolMapping & formatters", () => {
  it("maps known coin IDs to Binance pairs", () => {
    expect(COINGECKO_TO_BINANCE.bitcoin).toBe("btcusdt");
    expect(COINGECKO_TO_BINANCE.ethereum).toBe("ethusdt");
    expect(getCoinGeckoId("btcusdt")).toBe("bitcoin");
  });

  it("maps every configured pair in both directions, case-insensitively", () => {
    for (const [coinId, pair] of Object.entries(COINGECKO_TO_BINANCE)) {
      expect(getBinanceSymbol(coinId.toUpperCase())).toBe(pair);
      expect(getCoinGeckoId(pair.toUpperCase())).toBe(BINANCE_TO_COINGECKO[pair]);
    }
    expect(getBinanceSymbol("unknown")).toBeUndefined();
    expect(getCoinGeckoId("unknownusdt")).toBeUndefined();
  });

  it("exports the crypto visual tokens and animation keyframes", () => {
    expect(cryptoTheme.colors.status.bullish).toBe("#10B981");
    expect(cryptoTheme.effects.glass.backdropFilter).toBe("blur(20px)");
    expect(cryptoTheme.animations.glowPulse.animation).toContain("glowPulse");
    expect(cryptoKeyframes).toContain("@keyframes slideIn");
  });

  it("formatCurrency handles valid numbers and nullish/NaN values", () => {
    expect(formatCurrency(null)).toBe("0,00 €");
    expect(formatCurrency(undefined)).toBe("0,00 €");
    expect(formatCurrency(Number.NaN)).toBe("0,00 €");
    expect(formatCurrency(1234.5, "EUR", "es-ES")).toContain("1234,50");
  });

  it("formatLargeNumber handles trillions, billions, millions, thousands, small numbers, and nullish", () => {
    expect(formatLargeNumber(null)).toBe("0 €");
    expect(formatLargeNumber(undefined)).toBe("0 €");
    expect(formatLargeNumber(Number.NaN)).toBe("0 €");
    expect(formatLargeNumber(2_500_000_000_000)).toBe("2.50 B€");
    expect(formatLargeNumber(3_500_000_000)).toBe("3.50 MM€");
    expect(formatLargeNumber(4_500_000)).toBe("4.50 M€");
    expect(formatLargeNumber(5_500)).toBe("5.50 K€");
    expect(formatLargeNumber(500)).toContain("500,00");
  });

  it("formats percentages, compact values, dates, relative times, changes, and addresses", () => {
    expect(formatPercentage(null)).toBe("0.00%");
    expect(formatPercentage(Number.NaN)).toBe("0.00%");
    expect(formatPercentage(4.25)).toBe("+4.25%");
    expect(formatPercentage(-4.25, 1)).toBe("-4.3%");
    expect(formatCompactNumber(12500)).toBe("13K");
    expect(formatDate("2025-01-02T03:04:00.000Z")).toContain("Jan");
    expect(formatPriceChange(0)).toEqual({ text: "+0.00%", color: "#10B981", icon: "↑" });
    expect(formatPriceChange(-2)).toEqual({ text: "-2.00%", color: "#EF4444", icon: "↓" });
    expect(truncateAddress("short")).toBe("short");
    expect(truncateAddress("1234567890123456")).toBe("123456...3456");
    expect(truncateAddress("abcdefghij", 3, 2)).toBe("abc...ij");
  });

  it("formats relative times across minute, hour, day, and recent ranges", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2025-01-10T12:00:00.000Z"));
    expect(formatRelativeTime("2025-01-10T11:59:00.000Z")).toBe("1m ago");
    expect(formatRelativeTime("2025-01-10T10:00:00.000Z")).toBe("2h ago");
    expect(formatRelativeTime("2025-01-08T12:00:00.000Z")).toBe("2d ago");
    expect(formatRelativeTime("2025-01-10T12:00:00.000Z")).toBe("Just now");
  });
});
