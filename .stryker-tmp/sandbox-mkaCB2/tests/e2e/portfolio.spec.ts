// @ts-nocheck
import { expect, test } from "@playwright/test";

const PORTFOLIO_ROUTES = [
  "/",
  "/servicios/pymes",
  "/freelance-madrid",
  "/legal/aviso-legal",
  "/legal/privacidad",
  "/legal/cookies",
];

const STATIC_DEMO_ROUTES = [
  "/zerodelay/",
  "/reformas/",
  "/proyectos/zeroplague/",
  "/proyectos/zeroatelier/",
  "/proyectos/zerorisk/",
];

test.describe("Portfolio — Forensic E2E Suite", () => {
  for (const route of PORTFOLIO_ROUTES) {
    test(`renders ${route} with zero console/page errors and no horizontal overflow`, async ({
      page,
    }) => {
      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];

      page.on("console", (msg) => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
      });
      page.on("pageerror", (err) => {
        pageErrors.push(err.message);
      });

      const response = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(response?.status()).toBeLessThan(400);

      await expect(page.locator("body")).toBeVisible();
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 2,
      );
      expect(hasOverflow).toBe(false);
      expect(consoleErrors).toEqual([]);
      expect(pageErrors).toEqual([]);
    });
  }

  for (const route of STATIC_DEMO_ROUTES) {
    test(`loads sub-demo ${route} with HTTP < 400 and visible body`, async ({
      page,
    }) => {
      const response = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(response?.status()).toBeLessThan(400);
      await expect(page.locator("body")).toBeVisible();
    });
  }

  test("home displays J.Barranco diptych, NeighNet (no space), and pricing section", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.getByText("NeighNet", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("Zero Chaos", { exact: true }).first()).toBeVisible();
    await expect(page.locator("#tarifas")).toBeAttached();
  });
});
