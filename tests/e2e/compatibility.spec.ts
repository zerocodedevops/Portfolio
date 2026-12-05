import { expect, test } from "@playwright/test";
import { resolve } from "node:path";

const units = [
	{ name: "Portfolio", url: "http://127.0.0.1:4180/" },
	{ name: "J.Barranco", url: "http://127.0.0.1:4182/proyectos/jbarranco/" },
	{
		name: "NeighNetZ",
		url: "http://127.0.0.1:4174/proyectos/neighnet/",
		frame: true,
	},
	{ name: "ZeroDelay", url: "http://127.0.0.1:4179/zerodelay/" },
	{ name: "Analytics", url: "http://127.0.0.1:4175/e2e.html", mock: "analytics" },
	{ name: "Crypto", url: "http://127.0.0.1:4176/e2e.html", mock: "crypto" },
	{ name: "ZeroVanity", url: "http://127.0.0.1:4177/" },
	{ name: "Zero Chaos", url: "/reformas/", staticFile: "dist/reformas/reformas/index.html" },
	{ name: "ZeroShop", url: "http://127.0.0.1:4178/proyectos/zeroshop/" },
	{ name: "ZeroPlague", url: "/proyectos/zeroplague/" },
	{ name: "ZeroAtelier", url: "http://127.0.0.1:4181/" },
	{ name: "ZeroRisk", url: "/proyectos/zerorisk.html" },
];

const cryptoMarkets = Array.from({ length: 10 }, (_, index) => ({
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

const imageStub = Uint8Array.from(
	atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/F5kAAAAASUVORK5CYII="),
	(char) => char.charCodeAt(0),
);

test.describe("Browser compatibility smoke — Firefox and WebKit", () => {
	for (const unit of units) {
		test(`${unit.name} loads and renders without uncaught errors`, async ({ page }, testInfo) => {
			test.skip(
				!['desktop-firefox', 'desktop-webkit'].includes(testInfo.project.name),
				"This compatibility pass targets Firefox and WebKit; Chromium is covered by the existing desktop/mobile runs.",
			);

			const pageErrors: string[] = [];
			page.on("pageerror", (error) => pageErrors.push(error.message));

			if (unit.mock === "analytics") {
				await page.route("**/api/analytics/dashboard?**", (route) =>
					route.fulfill({ json: { kpi: {}, salesTrend: [], revenueByDevice: [], conversionFunnel: [] } }),
				);
			}
			if (unit.mock === "crypto") {
				await page.route("**/api.coingecko.com/api/v3/**", async (route) => {
					const url = route.request().url();
					if (url.includes("/global")) {
						await route.fulfill({ json: { data: { total_market_cap: { usd: 2_500_000_000_000 }, total_volume: { usd: 90_000_000_000 }, market_cap_percentage: { btc: 55.4, eth: 17.2 }, market_cap_change_percentage_24h_usd: 1.2 } } });
					} else if (url.includes("/search/trending")) {
						await route.fulfill({ json: { coins: [] } });
					} else {
						await route.fulfill({ json: cryptoMarkets });
					}
				});
				await page.route("**/assets.example.test/**", (route) =>
					route.fulfill({ status: 200, contentType: "image/png", body: imageStub }),
				);
				await page.route("**/api/crypto/**", (route) =>
					route.fulfill({ json: { prices: [[Date.now(), 65000]], market_caps: [], total_volumes: [] } }),
				);
			}
			if (unit.staticFile) {
				await page.route(`**${unit.url}`, (route) =>
					route.fulfill({ path: resolve(unit.staticFile!) }),
				);
			}

			const response = await page.goto(unit.url, { waitUntil: "domcontentloaded" });
			expect(response?.status(), `${unit.name} HTTP response`).toBe(200);
			await expect(page.locator("body")).toBeVisible();
			if (unit.name === "Crypto") {
				await expect(page.getByRole("heading", { name: "Crypto Market Dashboard" })).toBeVisible();
			}

			if (unit.frame) {
				const authFrame = page.frameLocator("iframe.stitch-frame");
				await expect(authFrame.getByRole("heading", { name: "Bienvenido de nuevo" })).toBeVisible();
			} else {
				await expect(page.locator("body")).toHaveText(/\S{12,}/);
			}

			if (unit.name === "ZeroAtelier") {
				const compiledStyles = page.locator('link[rel="stylesheet"][href*="tailwind.generated.css"]');
				await expect.poll(() => compiledStyles.evaluate((link: HTMLLinkElement) => Boolean(link.sheet))).toBe(true);
				await expect(page.locator('script[src*="cdn.tailwindcss.com"]')).toHaveCount(0);

				const lazyImage = page.locator('img[alt="Muestrario de molduras de autor"]');
				await expect(lazyImage).toHaveAttribute("loading", "lazy");
				await lazyImage.scrollIntoViewIfNeeded();
				await expect.poll(() => lazyImage.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);

				await page.getByRole("button", { name: "Arte", exact: true }).click();
				await expect(page.locator('#gallery-grid [data-category="arte"]')).toBeVisible();
				await expect(page.locator('#gallery-grid [data-category="camisetas deporte"]')).toBeHidden();

				await page.getByRole("button", { name: "Wengué Oscuro" }).click();
				await expect(page.locator("#preview-caption")).toContainText("Madera Oscura Wengué");
				await expect(page.locator("#interactive-frame")).toHaveCSS("border-top-color", "rgb(45, 34, 30)");
			}

			if (unit.name === "ZeroRisk") {
				const compiledStyles = page.locator('link[rel="stylesheet"][href*="zero-risk-tailwind.css"]');
				await expect.poll(() => compiledStyles.evaluate((link: HTMLLinkElement) => Boolean(link.sheet))).toBe(true);
				await expect(page.locator('script[src*="cdn.tailwindcss.com"]')).toHaveCount(0);
				await expect(page.locator("body")).toContainText(/Vanguard PRL/i);
				await expect(page.locator("body")).toHaveCSS("background-color", "rgb(16, 20, 25)");
			}

			expect(pageErrors, `${unit.name} uncaught browser errors`).toEqual([]);
		});
	}
});
