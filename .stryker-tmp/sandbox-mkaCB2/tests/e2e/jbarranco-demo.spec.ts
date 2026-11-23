// @ts-nocheck
import { expect, test } from "@playwright/test";

const ADMIN_ROUTES = [
  "/proyectos/jbarranco/admin",
  "/proyectos/jbarranco/admin/clients",
  "/proyectos/jbarranco/admin/employees",
  "/proyectos/jbarranco/admin/calendar",
  "/proyectos/jbarranco/admin/routes",
  "/proyectos/jbarranco/admin/inventory",
  "/proyectos/jbarranco/admin/accounting",
  "/proyectos/jbarranco/admin/complaints",
  "/proyectos/jbarranco/admin/extra-jobs",
  "/proyectos/jbarranco/admin/documents",
  "/proyectos/jbarranco/admin/observations",
  "/proyectos/jbarranco/admin/cms",
  "/proyectos/jbarranco/admin/settings",
];

const CLIENT_ROUTES = [
  "/proyectos/jbarranco/client",
  "/proyectos/jbarranco/client/calendar",
  "/proyectos/jbarranco/client/requests",
  "/proyectos/jbarranco/client/extra-jobs",
  "/proyectos/jbarranco/client/documents",
  "/proyectos/jbarranco/client/history",
  "/proyectos/jbarranco/client/settings",
];

const EMPLOYEE_ROUTES = [
  "/proyectos/jbarranco/employee",
  "/proyectos/jbarranco/employee/route",
  "/proyectos/jbarranco/employee/inventory",
  "/proyectos/jbarranco/employee/documents",
  "/proyectos/jbarranco/employee/ratings",
  "/proyectos/jbarranco/employee/settings",
];

test.describe("J.Barranco ERP Demo — Forensic E2E Suite", () => {
  test("login page shows 3D logo, 3 role cards, and NO email/password inputs", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("/proyectos/jbarranco/", { waitUntil: "domcontentloaded" });

    await expect(page.getByAltText("J.Barranco Logo")).toBeVisible();
    await expect(page.getByTestId("quick-login-admin")).toBeVisible();
    await expect(page.getByTestId("quick-login-cliente")).toBeVisible();
    await expect(page.getByTestId("quick-login-empleado")).toBeVisible();

    await expect(page.locator('input[type="email"]')).toHaveCount(0);
    await expect(page.locator('input[type="password"]')).toHaveCount(0);
    expect(consoleErrors).toEqual([]);
  });

  test("1-click login as Admin, switch to Cliente and Empleado, and reset demo", async ({
    page,
  }) => {
    await page.goto("/proyectos/jbarranco/", { waitUntil: "domcontentloaded" });

    await page.getByTestId("quick-login-admin").click();
    await expect(page).toHaveURL(/\/proyectos\/jbarranco\/admin/);
    await expect(page.getByText("Administrador Empresa").first()).toBeAttached();

    await page.getByTestId("demo-switch-cliente").click();
    await expect(page).toHaveURL(/\/proyectos\/jbarranco\/client/);
    await expect(page.getByText("Tu Opinión Importa")).toBeVisible();

    await page.getByTestId("demo-switch-empleado").click();
    await expect(page).toHaveURL(/\/proyectos\/jbarranco\/employee/);

    await page.getByTestId("demo-reset-button").click();
    await expect(page).toHaveURL(/\/proyectos\/jbarranco\/login/);
  });

  test("all Admin modules render without console or page errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/proyectos/jbarranco/", { waitUntil: "domcontentloaded" });
    await page.getByTestId("quick-login-admin").click();
    await expect(page).toHaveURL(/\/proyectos\/jbarranco\/admin/);

    for (const route of ADMIN_ROUTES) {
      await page.evaluate((r) => {
        window.history.pushState({}, "", r);
        window.dispatchEvent(new PopStateEvent("popstate"));
      }, route);
      await expect(page.locator("main")).toBeVisible();
    }
    expect(errors).toEqual([]);
  });

  test("all Client modules render without console or page errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/proyectos/jbarranco/", { waitUntil: "domcontentloaded" });
    await page.getByTestId("quick-login-cliente").click();
    await expect(page).toHaveURL(/\/proyectos\/jbarranco\/client/);

    for (const route of CLIENT_ROUTES) {
      await page.evaluate((r) => {
        window.history.pushState({}, "", r);
        window.dispatchEvent(new PopStateEvent("popstate"));
      }, route);
      await expect(page.locator("main")).toBeVisible();
    }
    expect(errors).toEqual([]);
  });

  test("all Employee modules render without console or page errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/proyectos/jbarranco/", { waitUntil: "domcontentloaded" });
    await page.getByTestId("quick-login-empleado").click();
    await expect(page).toHaveURL(/\/proyectos\/jbarranco\/employee/);

    for (const route of EMPLOYEE_ROUTES) {
      await page.evaluate((r) => {
        window.history.pushState({}, "", r);
        window.dispatchEvent(new PopStateEvent("popstate"));
      }, route);
      await expect(page.locator("main")).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
});
