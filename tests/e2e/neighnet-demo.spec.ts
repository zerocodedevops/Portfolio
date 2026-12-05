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

  test("renders its sanitized demo screen when Trusted Types is enforced", async ({ page }) => {
    await page.route("**/proyectos/neighnet/login", async (route) => {
      const response = await route.fetch();
      const html = (await response.text()).replace(
        "<head>",
        '<head><meta http-equiv="Content-Security-Policy" content="require-trusted-types-for \'script\'; trusted-types dompurify">',
      );
      await route.fulfill({ response, body: html });
    });

    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.stack || error.message));
    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });
    await page.goto(`${NEIGHNET_PREVIEW_URL}login`);

    await page.waitForTimeout(500);
    const pageState = await page.locator("#root").innerText();
    expect({ pageErrors, consoleErrors }, JSON.stringify({ pageErrors, consoleErrors, pageState })).toEqual({
      pageErrors: [],
      consoleErrors: [],
    });
    const loginFrame = page.frameLocator('iframe[title="NeighNetZ · Iniciar sesión"]');
    await expect(loginFrame.getByText("Acceso rápido Demo (sin credenciales)")).toBeVisible();
    expect(consoleErrors).toEqual([]);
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
    const unsafeReferenceMarkup = await loginFrame.locator("html").evaluate((root) => {
      const urlAttributes = new Set(["href", "src", "xlink:href", "action", "formaction"]);
      const unsafeUrls = [...root.querySelectorAll("*")].flatMap((element) =>
        [...element.attributes]
          .filter((attribute) => urlAttributes.has(attribute.name.toLowerCase()))
          .filter((attribute) => attribute.value.split("").filter((character) => character > " ").join("").toLowerCase().startsWith("javascript:"))
          .map((attribute) => attribute.value),
      );
      return {
        externalScripts: [...root.querySelectorAll("script[src]")].map((script) => script.getAttribute("src")),
        unsafeUrls,
        inlineHandlers: [...root.querySelectorAll("*")].flatMap((element) =>
          [...element.attributes].filter((attribute) => /^on/i.test(attribute.name)).map((attribute) => attribute.name),
        ),
        nestedDocuments: root.querySelectorAll("[srcdoc]").length,
        localTailwind: [...root.querySelectorAll('link[rel="stylesheet"]')]
          .some((link) => link.getAttribute("href")?.includes("stitch-tailwind.css")),
      };
    });
    expect(unsafeReferenceMarkup).toEqual({
      externalScripts: [],
      unsafeUrls: [],
      inlineHandlers: [],
      nestedDocuments: 0,
      localTailwind: true,
    });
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
