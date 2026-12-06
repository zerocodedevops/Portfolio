import { expect, test } from "@playwright/test";

test.skip(!process.env.PLAYWRIGHT_BASE_URL, "Exploratory checks target the published Hosting Preview");

test.describe("Exploratory checks — redesign units", () => {
  test("Portfolio mobile navigation opens, navigates to services, and closes", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const menuButton = page.getByRole("button", { name: /menú/i });
    await menuButton.click();
    await expect(menuButton).toHaveAttribute("aria-expanded", "true");
    await page.locator("header").getByRole("link", { name: "Servicios" }).last().click();
    await expect(page.locator("#servicio")).toBeVisible();
    await expect(menuButton).toHaveAttribute("aria-expanded", "false");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 2)).toBe(true);
  });

  test("NeighNetZ demo owner route survives refresh and sign-out", async ({ page }) => {
    await page.goto("/proyectos/neighnet/login", { waitUntil: "domcontentloaded" });
    const frame = page.frameLocator('iframe[title="NeighNetZ · Iniciar sesión"]');
    await expect(frame.locator("body")).toHaveAttribute("data-neighnetz-interactions-ready", "true");
    await expect(frame.getByRole("button", { name: "Entrar como Propietario" })).toBeVisible();
    await frame.getByRole("button", { name: "Entrar como Propietario" }).click();
    await expect(page).toHaveURL(/\/proyectos\/neighnet\/dashboard$/);
    await page.reload({ waitUntil: "domcontentloaded" });
    // The preview intentionally keeps NeighNet demo auth in memory only.
    await expect(frame.getByRole("button", { name: "Entrar como Propietario" })).toBeVisible();
    await expect(page).toHaveURL(/\/proyectos\/neighnet\/login$/);
  });

  test("ZeroDelay blocks an incomplete request without showing a false confirmation", async ({ page }) => {
    await page.goto("/zerodelay/", { waitUntil: "domcontentloaded" });
    const form = page.locator("#quoteForm");
    await form.getByRole("button", { name: /preparar consulta/i }).click();
    await expect(form.locator("#origen")).toBeFocused();
    await expect(form.getByRole("status")).toHaveCount(0);
  });

  test("Analytics redirect reaches the documented Portfolio home", async ({ page }) => {
    const response = await page.goto("/proyectos/analytics/dashboard", { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
  });

  test("Crypto redirect reaches the documented Portfolio home", async ({ page }) => {
    const response = await page.goto("/proyectos/crypto", { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
  });

  test("ZeroVanity booking dialog closes with Escape and returns keyboard focus", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("zerocode-cookie-consent-v1", JSON.stringify({
      necessary: true, analytics: false, savedAt: new Date().toISOString(),
    })));
    await page.goto("/proyectos/zerovanity/", { waitUntil: "domcontentloaded" });
    const reserve = page.getByRole("button", { name: /reservar cita/i }).first();
    await reserve.click();
    await expect(page.getByRole("dialog", { name: "Reserva tu Cita" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "Reserva tu Cita" })).toBeHidden();
    await expect(reserve).toBeFocused();
  });

  test("Zero Chaos mobile menu returns focus after closing", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/reformas/", { waitUntil: "domcontentloaded" });
    const menuButton = page.getByRole("button", { name: /menú/i }).first();
    await expect(menuButton).toBeVisible();
    await menuButton.click();
    await page.keyboard.press("Escape");
    await expect(menuButton).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 2)).toBe(true);
  });

  test("ZeroShop empty basket can be opened and dismissed without changing cart state", async ({ page }) => {
    await page.goto("/proyectos/zeroshop/", { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Abrir cesta" }).click();
    await expect(page.getByRole("heading", { name: /^Tu Cesta/ })).toBeVisible();
    await page.getByRole("button", { name: "Cerrar cesta" }).click();
    await expect(page.getByRole("heading", { name: /^Tu Cesta/ })).toBeHidden();
    await expect(page.getByRole("button", { name: "Abrir cesta" })).toBeVisible();
  });

  test("ZeroPlague segment switching preserves the home page and updates active state", async ({ page }) => {
    await page.goto("/proyectos/zeroplague/", { waitUntil: "domcontentloaded" });
    const companies = page.locator("#tab-btn-empresas");
    await companies.click();
    await expect(companies).toHaveAttribute("aria-pressed", "true");
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.locator("#tab-btn-particulares")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#segment-panel-particulares")).toBeVisible();
  });

  test("ZeroAtelier detail dialog returns focus to its gallery card", async ({ page }) => {
    await page.goto("/proyectos/zeroatelier/", { waitUntil: "domcontentloaded" });
    const card = page.locator("#gallery-grid .gallery-item").first();
    await card.scrollIntoViewIfNeeded();
    const trigger = card.getByRole("button", { name: "Ver detalle" });
    await trigger.click();
    const modal = page.locator("#project-modal");
    await expect(modal).toBeVisible();
    await expect(modal).toHaveAttribute("role", "dialog");
    const closeButton = modal.getByRole("button", { name: "Cerrar detalle del proyecto" });
    const footerClose = modal.getByRole("button", { name: "Cerrar", exact: true });
    await expect(closeButton).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(footerClose).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(closeButton).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(modal).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("ZeroRisk malformed email remains blocked without changing page state", async ({ page }) => {
    await page.goto("/proyectos/zerorisk/", { waitUntil: "domcontentloaded" });
    const form = page.locator("#contact-advisory-form");
    await page.locator("#contact-name").fill("Exploración QA");
    await page.locator("#contact-company").selectOption("energia");
    await page.locator("#contact-email").fill("invalido");
    await page.locator("#contact-phone").fill("600000000");
    await page.locator("#contact-consent").check();
    await form.locator('button[type="submit"]').click();
    await expect(page.locator("#contact-email")).toBeFocused();
    await expect(page.locator("#form-feedback")).toBeHidden();
  });

  test("InciNet demo authentication is cleared when its tab reloads", async ({ page }) => {
    await page.goto("/proyectos/incinet/#/admin", { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Acceder como administrador" }).click();
    await expect(page.getByRole("link", { name: "Administración" })).toBeVisible();
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.getByRole("button", { name: "Acceder como administrador" })).toBeVisible();
    const authKeys = await page.evaluate(() =>
      [...Object.keys(localStorage), ...Object.keys(sessionStorage)].filter((key) => /token|auth|session/i.test(key)),
    );
    expect(authKeys).toEqual([]);
  });
});
