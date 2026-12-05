import { expect, test } from "@playwright/test";
import { spawn, type ChildProcess } from "node:child_process";
import { resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const EXTERNAL_PREVIEW_URL = process.env.NEIGHNET_PREVIEW_URL
  ?? (process.env.PLAYWRIGHT_BASE_URL
    ? new URL("/proyectos/neighnet/", process.env.PLAYWRIGHT_BASE_URL).toString()
    : undefined);
const NEIGHNET_PREVIEW_URL = EXTERNAL_PREVIEW_URL ?? "http://127.0.0.1:4174/proyectos/neighnet/";
let previewProcess: ChildProcess | undefined;

test.beforeAll(async () => {
  const { request } = await import("@playwright/test");
  const probe = await request.newContext();
  try {
    const response = await probe.get(NEIGHNET_PREVIEW_URL);
    if (response.ok() && (await response.text()).includes("NeighNetZ Demo")) return;
    if (EXTERNAL_PREVIEW_URL) throw new Error(`NeighNet external preview returned ${response.status()}`);
  } catch {
    if (EXTERNAL_PREVIEW_URL) throw new Error(`NeighNet external preview is unavailable: ${NEIGHNET_PREVIEW_URL}`);
    // Start an isolated local preview below when the expected module is absent.
  } finally {
    await probe.dispose();
  }

  previewProcess = spawn(process.execPath, [resolve("apps/NeghNetZ/node_modules/vite/bin/vite.js"), "preview", "--host", "127.0.0.1", "--port", "4174", "--strictPort"], {
    cwd: "apps/NeghNetZ",
    stdio: "ignore",
    windowsHide: true,
  });
  const startedAt = Date.now();
  let ready = false;
  while (Date.now() - startedAt < 15_000) {
    if (previewProcess.exitCode !== null) throw new Error(`NeighNet preview exited with code ${previewProcess.exitCode}`);
    try {
      const { request } = await import("@playwright/test");
      const probe = await request.newContext();
      try {
        const response = await probe.get(NEIGHNET_PREVIEW_URL);
        ready = response.ok() && (await response.text()).includes("NeighNetZ Demo");
      } finally {
        await probe.dispose();
      }
    } catch {
      ready = false;
    }
    if (ready) break;
    await delay(250);
  }
  if (!ready) {
    previewProcess.kill();
    throw new Error("NeighNet preview did not become ready on port 4174");
  }
});

test.afterAll(async () => {
  if (previewProcess && previewProcess.exitCode === null) {
    previewProcess.kill();
    await Promise.race([
      new Promise<void>((resolveExit) => previewProcess?.once("exit", () => resolveExit())),
      delay(2_000),
    ]);
  }
  previewProcess = undefined;
});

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
