import { expect, test } from "@playwright/test";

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

  test("static demo styles survive third-party outages on narrow screens", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    const siteOrigin = new URL(test.info().project.use.baseURL as string).origin;

    await page.route("**/*", async (route) => {
      const requestOrigin = new URL(route.request().url()).origin;
      if (requestOrigin !== siteOrigin) {
        await route.abort();
        return;
      }
      await route.continue();
    });

    for (const route of ["/proyectos/zeroatelier", "/proyectos/zerorisk"]) {
      await page.goto(route, { waitUntil: "domcontentloaded" });

      if (route === "/proyectos/zerorisk") {
        await expect(page.locator('[data-brand-mark="vanguard-crest"]')).toHaveCount(2);
      }

      for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await expect(page.locator("main")).toBeVisible();
        const layout = await page.evaluate(() => ({
          documentWidth: document.documentElement.scrollWidth,
          viewportWidth: document.documentElement.clientWidth,
          bodyBackground: getComputedStyle(document.body).backgroundColor,
          iconsFontLoaded: document.fonts.check(
            '16px "Material Symbols Outlined"',
          ),
        }));

        expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth);
        expect(layout.bodyBackground).not.toBe("rgba(0, 0, 0, 0)");
        expect(layout.iconsFontLoaded).toBe(true);
      }
    }

    expect(pageErrors).toEqual([]);
  });
});
