import { expect, test } from "@playwright/test";
import { spawn, type ChildProcess } from "node:child_process";
import { resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const EXTERNAL_PREVIEW_URL = process.env.NEIGHNET_PREVIEW_URL
  ?? (process.env.PLAYWRIGHT_BASE_URL
    ? new URL("/proyectos/neighnet/", process.env.PLAYWRIGHT_BASE_URL).toString()
    : undefined);
let neighNetPreviewUrl = EXTERNAL_PREVIEW_URL;
let previewProcess: ChildProcess | undefined;

test.beforeAll(async ({}, testInfo) => {
  const { request } = await import("@playwright/test");
  const probe = await request.newContext();
  if (!neighNetPreviewUrl) {
    const projectIndex = ["desktop-chromium", "mobile-chromium", "desktop-firefox", "desktop-webkit"]
      .indexOf(testInfo.project.name);
    const port = 4174 + Math.max(projectIndex, 0) * 10 + testInfo.workerIndex;
    neighNetPreviewUrl = `http://127.0.0.1:${port}/proyectos/neighnet/`;
  }
  try {
    const response = await probe.get(neighNetPreviewUrl);
    if (response.ok() && (await response.text()).includes("NeighNet | Tu Comunidad en tu Mano")) return;
    if (EXTERNAL_PREVIEW_URL) throw new Error(`NeighNet external preview returned ${response.status()}`);
  } catch {
    if (EXTERNAL_PREVIEW_URL) throw new Error(`NeighNet external preview is unavailable: ${neighNetPreviewUrl}`);
    // Start an isolated local preview below when the expected module is absent.
  } finally {
    await probe.dispose();
  }

  const port = new URL(neighNetPreviewUrl).port;
  previewProcess = spawn(process.execPath, [resolve("apps/NeghNetZ/node_modules/vite/bin/vite.js"), "preview", "--host", "127.0.0.1", "--port", port, "--strictPort"], {
    cwd: resolve("apps/NeghNetZ"),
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
      const response = await probe.get(neighNetPreviewUrl);
        ready = response.ok() && (await response.text()).includes("NeighNet | Tu Comunidad en tu Mano");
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
    throw new Error(`NeighNet preview did not become ready at ${neighNetPreviewUrl}`);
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

    const response = await page.goto(neighNetPreviewUrl!, {
      waitUntil: "domcontentloaded",
    });
    expect(response?.status()).toBeLessThan(400);
    await expect(page.locator("body")).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
    );
    expect(hasOverflow).toBe(false);
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test("enters as the seeded owner, reaches the member area, switches to administration and signs out", async ({ page }) => {
    const externalRequests: string[] = [];
    page.on("request", (request) => {
      const url = new URL(request.url());
      if (url.origin !== new URL(neighNetPreviewUrl!).origin) externalRequests.push(url.origin);
    });

    await page.goto(`${neighNetPreviewUrl}login`);
    const loginFrame = page.frameLocator('iframe[title="NeighNetZ · Iniciar sesión"]');
    await expect(loginFrame.getByText("Acceso rápido Demo (sin credenciales)")).toBeVisible();
    await expect(loginFrame.locator("body")).toHaveAttribute("data-neighnetz-interactions-ready", "true");
    await loginFrame.getByRole("button", { name: "Entrar como Propietario" }).click();

    await expect(page).toHaveURL(new RegExp(`${neighNetPreviewUrl}dashboard$`));
    await expect(page.getByRole("banner")).toContainText("Modo Demo");
    await expect(page.getByRole("navigation", { name: "Secciones de propietarios" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Cerrar sesión" })).toBeVisible();

    await page.getByRole("button", { name: "Cerrar sesión" }).click();
    await expect(page).toHaveURL(new RegExp(`${neighNetPreviewUrl}login$`));

    const adminLoginFrame = page.frameLocator('iframe[title="NeighNetZ · Iniciar sesión"]');
    await expect(adminLoginFrame.locator("body")).toHaveAttribute("data-neighnetz-interactions-ready", "true");
    await adminLoginFrame.getByRole("button", { name: "Entrar como Administrador" }).click();
    await expect(page).toHaveURL(new RegExp(`${neighNetPreviewUrl}admin/panel$`));
    await expect(page.getByRole("link", { name: "Panel de Control" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Panel de Control de Administrador" })).toBeVisible();

    await page.getByRole("button", { name: "Cerrar sesión" }).click();
    await expect(page).toHaveURL(new RegExp(`${neighNetPreviewUrl}login$`));
    expect(externalRequests).toEqual([]);
  });
});
