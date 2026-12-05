import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { resolve } from "node:path";

const pages: Array<{
	unit: string;
	path: string;
	frame?: boolean;
	firebaseRewrite?: string;
}> = [
	{ unit: "Portfolio", path: "http://127.0.0.1:4180/" },
	{ unit: "J.Barranco Demo", path: "http://127.0.0.1:4182/proyectos/jbarranco/" },
	{
		unit: "NeighNetZ Demo",
		path: "http://127.0.0.1:4174/proyectos/neighnet/",
		frame: true,
	},
	{ unit: "Analytics", path: "http://127.0.0.1:4175/e2e.html" },
	{ unit: "Crypto", path: "http://127.0.0.1:4176/e2e.html" },
	{ unit: "ZeroVanity", path: "http://127.0.0.1:4177/" },
	{
		unit: "ZeroShop",
		path: "http://127.0.0.1:4184/proyectos/zeroshop/",
	},
	{ unit: "ZeroDelay", path: "http://127.0.0.1:4179/zerodelay/" },
	{
		unit: "Zero Chaos",
		path: "http://127.0.0.1:4185/reformas/",
	},
	{ unit: "ZeroPlague", path: "http://127.0.0.1:4183/" },
	{ unit: "ZeroAtelier", path: "http://127.0.0.1:4181/" },
	{ unit: "ZeroRisk", path: "/proyectos/zerorisk.html" },
];

test.describe("WCAG 2.2 AA automated audit — active units", () => {
	for (const { unit, path, frame, firebaseRewrite } of pages) {
		test(`${unit}: no automated WCAG 2.2 AA violations`, async ({ page }) => {
			if (unit === "Analytics") {
				await page.route("**/api/analytics/dashboard?**", (route) =>
					route.fulfill({ json: {
						kpi: {
							totalSales: { title: "Total Sales", value: 1284, change: 12, trend: "up" },
							totalRevenue: { title: "Revenue", value: "€42,500", change: 8, trend: "up" },
							conversionRate: { title: "Conversion", value: "3.8%", change: 1, trend: "up" },
							activeUsers: { title: "Active Users", value: "2,410", change: 4, trend: "up" },
						},
						salesTrend: [],
						revenueByDevice: [],
						conversionFunnel: [],
					} }),
				);
			}
			if (unit === "Crypto") {
				await page.route("**/api.coingecko.com/api/v3/coins/**", (route) =>
					route.fulfill({ json: { prices: [], market_caps: [], total_volumes: [] } }),
				);
				await page.route("**/api.coingecko.com/api/v3/global", (route) =>
					route.fulfill({ json: {
						data: { total_market_cap: { usd: 0 }, total_volume: { usd: 0 }, market_cap_percentage: { btc: 0, eth: 0 }, market_cap_change_percentage_24h_usd: 0 },
					} }),
				);
				await page.route("**/api.coingecko.com/api/v3/search/trending", (route) =>
					route.fulfill({ json: { coins: [] } }),
				);
				await page.route("**/api.coingecko.com/api/v3/coins/markets?**", (route) =>
					route.fulfill({ json: [] }),
				);
			}
			if (firebaseRewrite) {
				await page.route(`**${path}`, (route) =>
					route.fulfill({ path: resolve(firebaseRewrite) }),
				);
			}

			const zeroChaosCssResponse = unit === "Zero Chaos"
				? page.waitForResponse(
						(response) =>
							response.url().includes("127.0.0.1:4185/reformas/assets/") &&
								response.url().endsWith(".css"),
						{ timeout: 15_000 },
					)
				: undefined;
			await page.goto(path, { waitUntil: "commit", timeout: 15_000 });
			if (frame) {
				const demoFrame = page.frameLocator('iframe[title="NeighNetZ · Iniciar sesión"]');
				await expect(
					demoFrame.locator("body"),
				).toBeAttached();
				await expect(demoFrame.getByRole("heading", { level: 1 }).first()).toBeVisible();
			} else {
				await expect(page.locator("h1").first()).toBeVisible({ timeout: 15_000 });
			}
			if (zeroChaosCssResponse) {
				const cssResponse = await zeroChaosCssResponse;
				expect(cssResponse.ok(), "Zero Chaos stylesheet must return HTTP 200").toBe(true);
				await page.waitForFunction(() => {
					const stylesheet = Array.from(document.styleSheets).find((sheet) =>
						sheet.href?.includes("/reformas/assets/") && sheet.href.endsWith(".css"),
					);
					if (!stylesheet) return false;
					try {
						return Array.from(stylesheet.cssRules).some((rule) =>
							"selectorText" in rule && rule.selectorText.includes(".zc-header"),
						);
					} catch {
						return false;
					}
				});
			}
			// Let asynchronous widgets and staggered entrance transitions settle before auditing.
			await page.waitForTimeout(1800);
			const results = await new AxeBuilder({ page })
				.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
				.analyze();
			const violations = results.violations.map(({ id, impact, nodes }) => ({
				id,
				impact,
				count: nodes.length,
				nodes: nodes.slice(0, 12).map(({ target, failureSummary }) => ({
					target,
					failureSummary,
				})),
			}));
			console.log(`[A11Y] ${JSON.stringify({ unit, violations })}`);
			expect(
				violations.length,
				`${unit} automated WCAG 2.2 AA violations: ${JSON.stringify(violations)}`,
			).toBe(0);
			const surface = frame
				? page.frameLocator("iframe.stitch-frame").locator("body")
				: page.locator("body");
			const snapshot = await surface.ariaSnapshot();
			const meaningfulRoles = snapshot
				.split("\n")
				.filter((line) => /heading|link|button|textbox|checkbox|navigation|main/.test(line))
				.slice(0, 12);
			console.log(`[A11Y TREE] ${unit}: ${meaningfulRoles.join(" | ")}`);
			expect(snapshot).toMatch(/heading/);
			expect(snapshot).toMatch(/button|link/);
			if (unit === "Zero Chaos") {
				await page.keyboard.press("Tab");
				const brand = page.locator(".zc-header__brand");
				await expect(brand).toBeFocused();
				const hasVisibleFocus = await brand.evaluate((element) => {
					const style = getComputedStyle(element);
					return style.outlineStyle !== "none" && Number.parseFloat(style.outlineWidth) > 0;
				});
				expect(hasVisibleFocus, "keyboard focus must be visible on the first desktop navigation target").toBe(true);

				if ((page.viewportSize()?.width ?? 0) <= 768) {
					await page.keyboard.press("Tab");
					const openMenu = page.getByRole("button", { name: "Abrir menú" });
					await expect(openMenu).toBeFocused();
					await openMenu.click();
					const menu = page.locator("#zc-mobile-navigation");
					await expect(menu).toHaveAttribute("aria-hidden", "false");
					await expect(menu.locator("button[aria-label='Cerrar menú']")).toBeFocused();
					await page.keyboard.press("Shift+Tab");
					await expect(menu.getByRole("link", { name: "Hablemos ↗" })).toBeFocused();
					await page.keyboard.press("Tab");
					await expect(menu.locator("button[aria-label='Cerrar menú']")).toBeFocused();
					await page.keyboard.press("Escape");
					await expect(menu).toHaveAttribute("aria-hidden", "true");
					await expect(page.getByRole("button", { name: "Abrir menú" })).toBeFocused();
					expect(await page.locator("body").evaluate((body) => getComputedStyle(body).overflow)).not.toBe("hidden");
				}
			}
		});
	}
});
