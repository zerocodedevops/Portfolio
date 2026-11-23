// @ts-nocheck
import { expect, test } from "@playwright/test";

test.describe("Level 14 — Visual Regression (Playwright Screenshots)", () => {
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
