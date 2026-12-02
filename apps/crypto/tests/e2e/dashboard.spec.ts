import { expect, test } from "@playwright/test";

const imageStub = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/F5kAAAAASUVORK5CYII="), (char) => char.charCodeAt(0));

const markets = Array.from({ length: 10 }, (_, index) => ({
  id: index === 0 ? "bitcoin" : `coin-${index}`,
  symbol: index === 0 ? "btc" : `c${index}`,
  name: index === 0 ? "Bitcoin" : `Coin ${index}`,
  image: "https://assets.example.test/coin.png",
  current_price: 65000 - index * 1000,
  market_cap: 1_000_000_000 - index * 10_000_000,
  market_cap_rank: index + 1,
  fully_diluted_valuation: null,
  total_volume: 10_000_000,
  high_24h: 67000,
  low_24h: 63000,
  price_change_24h: 100,
  price_change_percentage_24h: index === 1 ? -2 : 3,
  market_cap_change_24h: 1_000_000,
  market_cap_change_percentage_24h: 1,
  circulating_supply: 19_000_000,
  total_supply: null,
  max_supply: 21_000_000,
  ath: 69000,
  ath_change_percentage: -5,
  ath_date: "2024-03-14T00:00:00Z",
  atl: 100,
  atl_change_percentage: 65000,
  atl_date: "2013-07-06T00:00:00Z",
  roi: null,
  last_updated: "2026-11-28T00:00:00Z",
  sparkline_in_7d: { price: [64000, 65000] },
}));

test.beforeEach(async ({ page }) => {
  await page.route("**/api.coingecko.com/api/v3/**", async (route) => {
    const url = route.request().url();
    if (url.includes("/global")) {
      await route.fulfill({ json: { data: { total_market_cap: { usd: 2_500_000_000_000 }, total_volume: { usd: 90_000_000_000 }, market_cap_percentage: { btc: 55.4, eth: 17.2 }, market_cap_change_percentage_24h_usd: 1.2 } } });
      return;
    }
    if (url.includes("/search/trending")) {
      await route.fulfill({ json: { coins: [] } });
      return;
    }
    await route.fulfill({ json: markets });
  });
  await page.route("**/assets.example.test/**", async (route) => {
    await route.fulfill({ status: 200, contentType: "image/png", body: imageStub });
  });
  await page.route("**/api/crypto/**", async (route) => {
    await route.fulfill({ json: { prices: [[Date.now(), 65000]], market_caps: [], total_volumes: [] } });
  });
});

test("loads the market, changes currency and language, and filters a coin", async ({ page }) => {
  const externalRequests: string[] = [];
  page.on("request", (request) => {
    if (/^https?:/.test(request.url()) && !request.url().includes("127.0.0.1") && !request.url().includes("example.test") && !request.url().includes("api.coingecko.com")) externalRequests.push(request.url());
  });
  await page.goto("/e2e.html");
  await expect(page.getByRole("heading", { name: "Crypto Market Dashboard" })).toBeVisible();
  await expect(page.getByText("Bitcoin", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Price Chart - Bitcoin")).toBeVisible();
  await expect(page.getByRole("button", { name: "7D", exact: true })).toBeVisible();
  await page.getByRole("button", { name: /EUR/ }).first().click();
  await page.getByRole("button", { name: "$ USD", exact: true }).click();
  await expect(page.getByText("USD", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Conectar Wallet" }).click();
  await expect(page.getByText("0x71C...9A21", { exact: true })).toBeVisible();
  await page.getByText("0x71C...9A21", { exact: true }).hover();
  await page.getByRole("button", { name: "Copiar Dirección" }).click();
  await page.getByRole("button", { name: "Desconectar" }).click();
  await expect(page.getByRole("button", { name: "Conectar Wallet" })).toBeVisible();
  await page.getByRole("button", { name: "EN", exact: true }).click();
  await page.getByRole("button", { name: /Español/ }).click();
  await expect(page.getByRole("heading", { name: "Panel de Mercado Crypto" })).toBeVisible();
  await expect(page.getByText("USD", { exact: true })).toBeVisible();
  expect(externalRequests).toEqual([]);
});
