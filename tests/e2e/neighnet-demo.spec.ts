import { expect, test } from "@playwright/test";

const NEIGHNET_PREVIEW_URL = "http://127.0.0.1:4174/proyectos/neighnet/";

test.describe("NeighNet Demo — Forensic E2E Suite", () => {
  test("loads /proyectos/neighnet/ without console errors or horizontal overflow", async ({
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

    const response = await page.goto(NEIGHNET_PREVIEW_URL, {
      waitUntil: "domcontentloaded",
    });
    expect(response?.status()).toBeLessThan(400);
    await expect(page.locator("body")).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 2,
    );
    expect(hasOverflow).toBe(false);
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test("enters as the seeded owner, reaches the member area, switches to administration and signs out", async ({ page }) => {
    const externalRequests: string[] = [];
    page.on("request", (request) => {
      const url = new URL(request.url());
      if (url.origin !== new URL(NEIGHNET_PREVIEW_URL).origin) externalRequests.push(url.origin);
    });

    await page.goto(`${NEIGHNET_PREVIEW_URL}login`);
    const loginFrame = page.frameLocator('iframe[title="NeighNetZ · Iniciar sesión"]');
    await expect(loginFrame.getByText("Acceso rápido Demo (sin credenciales)")).toBeVisible();
    await expect(loginFrame.locator("body")).toHaveAttribute("data-neighnetz-interactions-ready", "true");
    await loginFrame.getByRole("button", { name: "Entrar como Propietario" }).click();

    await expect(page).toHaveURL(new RegExp(`${NEIGHNET_PREVIEW_URL}dashboard$`));
    await expect(page.getByRole("banner")).toContainText("Modo Demo");
    await expect(page.getByRole("navigation", { name: "Secciones de propietarios" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Cerrar sesión" })).toBeVisible();

    await page.getByRole("button", { name: "Cerrar sesión" }).click();
    await expect(page).toHaveURL(new RegExp(`${NEIGHNET_PREVIEW_URL}login$`));

    const adminLoginFrame = page.frameLocator('iframe[title="NeighNetZ · Iniciar sesión"]');
    await expect(adminLoginFrame.locator("body")).toHaveAttribute("data-neighnetz-interactions-ready", "true");
    await adminLoginFrame.getByRole("button", { name: "Entrar como Administrador" }).click();
    await expect(page).toHaveURL(new RegExp(`${NEIGHNET_PREVIEW_URL}admin/panel$`));
    await expect(page.getByRole("link", { name: "Panel de Control" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Panel de Control de Administrador" })).toBeVisible();

    await page.getByRole("button", { name: "Cerrar sesión" }).click();
    await expect(page).toHaveURL(new RegExp(`${NEIGHNET_PREVIEW_URL}login$`));
    expect(externalRequests).toEqual([]);
  });
});
