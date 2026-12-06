import { expect, test } from "@playwright/test";

const routes = [
  ["portfolio", "/"],
  ["jbarranco", "/proyectos/jbarranco"],
  ["neighnetz", "/proyectos/neighnet"],
  ["zerodelay", "/zerodelay"],
  ["analytics-redirect", "/proyectos/analytics/dashboard"],
  ["crypto-redirect", "/proyectos/crypto"],
  ["zerovanity", "/proyectos/zerovanity"],
  ["zero-chaos", "/reformas"],
  ["zeroshop", "/proyectos/zeroshop/"],
  ["zeroplague", "/proyectos/zeroplague"],
  ["zeroatelier", "/proyectos/zeroatelier"],
  ["zerorisk", "/proyectos/zerorisk"],
  ["incinet", "/proyectos/incinet/"],
] as const;

test.skip(
  !process.env.PLAYWRIGHT_BASE_URL,
  "Visual baselines are compared against the published Hosting Preview",
);

for (const [name, route] of routes) {
  test(`published visual baseline: ${name}`, async ({ page }, testInfo) => {
    test.setTimeout(120_000);
    test.skip(
      !["desktop-chromium", "mobile-chromium"].includes(testInfo.project.name),
      "Visual baselines are compared on desktop and mobile Chromium",
    );

    const viewport = testInfo.project.name === "mobile-chromium"
      ? { width: 390, height: 844 }
      : { width: 1440, height: 900 };
    await page.setViewportSize(viewport);
    await page.addInitScript(() => {
      localStorage.setItem(
        "zerocode-cookie-consent-v1",
        JSON.stringify({ necessary: true, analytics: false, savedAt: "2026-01-01T00:00:00.000Z" }),
      );
    });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(route, { waitUntil: "domcontentloaded" });
    await expect(page.locator("body")).toBeVisible();
    if (name === "zeroshop") {
      await expect(
        page.getByRole("button", { name: "Añadir Mochila Urbana Impermeable - Eco Canvas a la cesta" }),
      ).toBeVisible();
    }
    await page.evaluate(async () => {
      await document.fonts.ready;
      const families = [...new Set([...document.fonts].map(({ family }) => family))];
      await Promise.all(families.map((family) => document.fonts.load(`400 16px "${family}"`)));
      await document.fonts.ready;
    });
    await page.evaluate(async () => {
      document.documentElement.style.scrollBehavior = "auto";
      document.body.style.scrollBehavior = "auto";
      const step = Math.max(240, Math.floor(window.innerHeight * 0.75));
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 150));
      }
    });
    const brokenImages = await page.evaluate(async () => {
      const images = [...document.images];
      images.forEach((image) => {
        image.loading = "eager";
      });
      await Promise.race([
        Promise.all(images.map((image) => image.decode().catch(() => undefined))),
        new Promise((resolve) => setTimeout(resolve, 20_000)),
      ]);
      return images
        .filter((image) => !image.complete || image.naturalWidth === 0)
        .map((image) => image.currentSrc || image.src);
    });
    expect(brokenImages).toEqual([]);
    await page.evaluate(() => window.scrollTo({ top: 0, left: 0, behavior: "instant" }));
    await page.waitForFunction(() => window.scrollY === 0);
    await page.waitForTimeout(600);

    if (name === "portfolio") {
      const scrollIndicator = await page.evaluate(async () => {
        const rail = [...document.querySelectorAll<HTMLElement>(
          '[aria-hidden="true"].pointer-events-none.fixed',
        )].find((element) => element.classList.contains("bottom-6") && element.querySelector("ellipse"));
        const cube = rail?.querySelector("span.relative.block");
        if (!rail || !cube) return { progress: 0, markerTravel: 0 };

        const startY = cube.getBoundingClientRect().top;
        window.scrollTo({ top: document.documentElement.scrollHeight * 0.55, behavior: "instant" });
        await new Promise((resolve) => setTimeout(resolve, 800));
        const markerTravel = cube.getBoundingClientRect().top - startY;
        const progressValue = rail.children[1]?.getAttribute("style")?.match(/scaleY\(([^)]+)\)/)?.[1];
        window.scrollTo({ top: 0, behavior: "instant" });
        await new Promise((resolve) => setTimeout(resolve, 800));

        return { progress: Number(progressValue ?? 0), markerTravel };
      });
      expect(scrollIndicator.progress).toBeGreaterThan(0.1);
      expect(scrollIndicator.markerTravel).toBeGreaterThan(100);
    }

    const layout = await page.evaluate(() => ({
      documentWidth: document.documentElement.scrollWidth,
      viewportWidth: document.documentElement.clientWidth,
    }));
    expect(layout.viewportWidth).toBe(viewport.width);
    expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth + 2);

    const fullPageImage = await page.screenshot({
      animations: "disabled",
      fullPage: true,
      scale: "css",
      timeout: 60_000,
    });
    expect(fullPageImage).toMatchSnapshot(`${name}-${viewport.width}.png`, {
      maxDiffPixelRatio: 0.01,
    });
  });
}
