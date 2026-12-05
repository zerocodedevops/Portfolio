import { expect, test } from "@playwright/test";

const pages = [
	{ unit: "Portfolio", path: "http://127.0.0.1:4180/" },
	{ unit: "J.Barranco Demo", path: "http://127.0.0.1:4182/proyectos/jbarranco/" },
	{ unit: "NeighNetZ Demo", path: "http://127.0.0.1:4174/proyectos/neighnet/", frame: true },
	{ unit: "Analytics", path: "http://127.0.0.1:4175/e2e.html" },
	{ unit: "Crypto", path: "http://127.0.0.1:4176/e2e.html" },
	{ unit: "ZeroVanity", path: "http://127.0.0.1:4177/" },
	{ unit: "ZeroShop", path: "http://127.0.0.1:4184/proyectos/zeroshop/" },
	{ unit: "ZeroDelay", path: "http://127.0.0.1:4179/zerodelay/" },
	{ unit: "Zero Chaos", path: "http://127.0.0.1:4185/reformas/" },
	{ unit: "ZeroPlague", path: "http://127.0.0.1:4183/" },
	{ unit: "ZeroAtelier", path: "http://127.0.0.1:4181/" },
	{ unit: "ZeroRisk", path: "/proyectos/zerorisk.html" },
];

function activeFocusInfo() {
	const element = document.activeElement;
	if (!element || element === document.body || element === document.documentElement) return null;
	const rect = element.getBoundingClientRect();
	const style = getComputedStyle(element);
	const classes = typeof element.className === "string" ? element.className : element.getAttribute("class") || "";
	const labelledBy = (element.getAttribute("aria-labelledby") || "")
		.split(/\s+/)
		.filter(Boolean)
		.map((id) => document.getElementById(id)?.textContent || "")
		.join(" ");
	const associatedLabel = element.id
		? document.querySelector(`label[for="${CSS.escape(element.id)}"]`)
		: null;
	const nativeLabels = "labels" in element
		? Array.from((element as HTMLInputElement).labels || [])
				.map((label) => label.textContent || "")
				.join(" ")
		: "";
	const labels = nativeLabels || associatedLabel?.textContent || "";
	return {
		tag: element.tagName.toLowerCase(),
		id: element.id || "",
		type: element.getAttribute("type") || "",
		placeholder: element.getAttribute("placeholder") || "",
		markup: element.outerHTML.slice(0, 180),
		name:
			element.getAttribute("aria-label") ||
			labelledBy ||
			labels ||
			element.getAttribute("title") ||
			element.getAttribute("placeholder") ||
			element.getAttribute("alt") ||
			element.textContent?.trim().replace(/\s+/g, " ").slice(0, 60) ||
			"",
		visible:
			rect.width > 0 &&
			rect.height > 0 &&
			style.visibility !== "hidden" &&
			style.display !== "none",
		focusVisible: element.matches(":focus-visible"),
		focusStyle:
			style.outlineStyle !== "none" ||
			style.boxShadow !== "none" ||
			(element.matches(":focus-visible") && /focus:(border|ring)/.test(classes)),
	};
}

test.describe("Keyboard access across active units", () => {
	for (const { unit, path, frame } of pages) {
		test(`${unit}: Tab reaches visible interactive controls`, async ({ page }) => {
			await page.emulateMedia({ reducedMotion: "reduce" });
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
			await page.goto(path, { waitUntil: "domcontentloaded" });
			if (frame) {
				await expect(
					page.frameLocator('iframe[title="NeighNetZ · Iniciar sesión"]').getByRole("heading", { level: 1 }).first(),
				).toBeVisible();
			} else {
				await expect(page.locator("h1").first()).toBeVisible({ timeout: 15_000 });
			}

			const reached: string[] = [];
			for (let index = 0; index < 10; index += 1) {
				await page.keyboard.press("Tab");
				const focus = frame
					? await page.frameLocator('iframe[title="NeighNetZ · Iniciar sesión"]').locator("body").evaluate(activeFocusInfo)
					: await page.evaluate(activeFocusInfo);
				if (focus === null) break;
				expect(focus?.visible, `${unit} Tab stop ${index + 1} should be visible`).toBe(true);
				expect(focus?.name, `${unit} Tab stop ${index + 1} should expose a name (${JSON.stringify(focus)})`).not.toBe("");
				expect(focus?.focusStyle, `${unit} Tab stop ${index + 1} should show keyboard focus (${JSON.stringify(focus)})`).toBe(true);
				reached.push(`${focus?.tag}:${focus?.name}`);
			}
			expect(reached.length, `${unit} should expose at least one keyboard stop`).toBeGreaterThan(0);
			console.log(`[KEYBOARD] ${unit}: ${reached.join(" | ")}`);
		});
	}
});
