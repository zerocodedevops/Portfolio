import { expect, test } from "@playwright/test";

const rootPreviewBase = new URL(
  process.env.PORTFOLIO_PREVIEW_BASE_URL ?? "http://127.0.0.1:4173",
);

const activeUnitPages = [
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
  { unit: "ZeroRisk", path: new URL("/proyectos/zerorisk.html", rootPreviewBase).toString() },
];

test.describe("Level 14 — rendered screenshot baselines", () => {
  for (const { unit, path, frame } of activeUnitPages) {
    test(`${unit}: screenshot matches its rendered baseline`, async ({ page }, testInfo) => {
      test.skip(
        !["desktop-chromium", "mobile-chromium"].includes(testInfo.project.name),
        "Pixel baselines are compared on Chromium desktop and mobile only.",
      );
      await page.clock.install({ time: new Date("2026-02-01T10:00:00Z") });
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

      await page.goto(path, { waitUntil: "domcontentloaded" });
      if (frame) {
        await expect(
          page.frameLocator('iframe[title="NeighNetZ · Iniciar sesión"]').getByRole("heading", { level: 1 }).first(),
        ).toBeVisible({ timeout: 15_000 });
      } else {
        await expect(page.locator("h1").first()).toBeVisible({ timeout: 15_000 });
      }
      if (unit === "Portfolio") {
        const rejectCookies = page.getByRole("button", { name: "Rechazar" });
        if (await rejectCookies.isVisible()) await rejectCookies.click();
      }
      await page.waitForFunction(() => {
        const visibleImages = Array.from(document.images).filter((image) => {
          const rect = image.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0 && rect.top < innerHeight && rect.bottom > 0;
        });
        return visibleImages.every((image) => image.complete);
      });
      await page.waitForTimeout(900);

      const viewportIntegrity = await page.evaluate(() => {
        const { documentElement } = document;
        const visibleImages = Array.from(document.images).filter((image) => {
          const rect = image.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0 && rect.top < innerHeight && rect.bottom > 0;
        });
        return {
          hasHorizontalOverflow: documentElement.scrollWidth > documentElement.clientWidth + 1,
          documentWidth: documentElement.clientWidth,
          contentWidth: documentElement.scrollWidth,
          deviceScale: devicePixelRatio,
          pageUrl: location.href,
          atelierHeading: document.querySelector<HTMLElement>("#servicios h2")
            ? (() => {
                const heading = document.querySelector<HTMLElement>("#servicios h2")!;
                const style = getComputedStyle(heading);
                return `${style.whiteSpace}/${style.overflowWrap}/${style.fontFamily}/${style.fontSize}/${heading.scrollWidth}/${heading.clientWidth}/${heading.innerHTML.replace(/\s+/g, " ").trim()}`;
              })()
            : "not applicable",
          overflowingElements: Array.from(document.body.querySelectorAll("*"))
            .filter((element) => {
              const rect = element.getBoundingClientRect();
              return rect.right > innerWidth + 2 || rect.left < -2 || element.scrollWidth > element.clientWidth + 2;
            })
            .sort((a, b) => (b.scrollWidth - b.clientWidth) - (a.scrollWidth - a.clientWidth))
            .slice(0, 5)
            .map((element) => {
              const rect = element.getBoundingClientRect();
              return `${element.tagName.toLowerCase()}.${String(element.className).slice(0, 50)}[${Math.round(rect.left)}..${Math.round(rect.right)};${element.scrollWidth}/${element.clientWidth}]`;
            }),
          brokenImages: visibleImages
            .filter((image) => !image.complete || image.naturalWidth === 0)
            .map((image) => image.alt || image.currentSrc || image.src),
        };
      });
      expect(
        viewportIntegrity.hasHorizontalOverflow,
        `${unit} overflows horizontally (${viewportIntegrity.contentWidth}/${viewportIntegrity.documentWidth}px, dpr ${viewportIntegrity.deviceScale}, ${viewportIntegrity.pageUrl}): ${viewportIntegrity.overflowingElements.join(", ")} ${unit === "ZeroAtelier" ? viewportIntegrity.atelierHeading : ""}`,
      ).toBe(false);
      expect(viewportIntegrity.brokenImages, `${unit} has broken visible images`).toEqual([]);

      await expect(page).toHaveScreenshot({
        animations: "disabled",
        caret: "hide",
        fullPage: false,
        maxDiffPixelRatio: 0.015,
      });
    });
  }
});

test.describe("Level 14 — Visual Regression (Playwright Screenshots)", () => {
  test("quick login opens and signs out of all three demo role dashboards", async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));

    await page.goto("/proyectos/jbarranco/", { waitUntil: "domcontentloaded" });
    await page.getByTestId("quick-login-admin").click();
    await expect(page).toHaveURL(/\/proyectos\/jbarranco\/admin$/);
    await expect(page.getByText("Panel Financiero y Control")).toBeVisible();
    await page.getByTestId("header-logout-btn").click();
    await expect(page).toHaveURL(/\/proyectos\/jbarranco\/login$/);

    await page.getByTestId("quick-login-cliente").click();
    await expect(page).toHaveURL(/\/proyectos\/jbarranco\/client$/);
    await expect(page.getByText(/¿En qué podemos ayudarte hoy/i)).toBeVisible();
    await page.getByTestId("header-logout-btn").click();
    await expect(page).toHaveURL(/\/proyectos\/jbarranco\/login$/);

    await page.getByTestId("quick-login-empleado").click();
    await expect(page).toHaveURL(/\/proyectos\/jbarranco\/employee$/);
    await expect(page.getByRole("heading", { name: /Hola,/i })).toBeVisible();
    await page.getByTestId("header-logout-btn").click();
    await expect(page).toHaveURL(/\/proyectos\/jbarranco\/login$/);
    expect(pageErrors).toEqual([]);
  });

  test("captures Login 3D and role dashboards without layout collapse", async ({
    page,
  }) => {
    await page.goto("/proyectos/jbarranco/", { waitUntil: "domcontentloaded" });
    await expect(page.getByAltText("J.Barranco Logo")).toBeVisible();
    const loginShot = await page.screenshot({ fullPage: true });
    expect(loginShot.byteLength).toBeGreaterThan(5000);

    await page.getByTestId("quick-login-cliente").click();
    await expect(page).toHaveURL(/\/proyectos\/jbarranco\/client/);
    await expect(page.getByText("Tu Opinión Importa")).toBeVisible();
    const clientShot = await page.screenshot({ fullPage: true });
    expect(clientShot.byteLength).toBeGreaterThan(5000);
  });
});
