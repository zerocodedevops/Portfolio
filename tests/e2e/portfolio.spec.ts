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
  "/proyectos/zeroplague/servicios.html",
  "/proyectos/zeroplague/empresas-y-comunidades.html",
  "/proyectos/zeroplague/contacto.html",
  "/proyectos/zeroatelier/",
  "/proyectos/zeroatelier.html",
  "/proyectos/zerorisk/",
  "/proyectos/zerorisk.html",
];

async function enforceStrictScriptPolicy(route: import("@playwright/test").Route) {
  const response = await route.fetch();
  await route.fulfill({
    response,
    headers: {
      ...response.headers(),
      "content-security-policy": "default-src 'self' data: https:; script-src 'self' 'unsafe-inline'; script-src-attr 'none'; require-trusted-types-for 'script'; trusted-types dompurify",
    },
  });
}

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

  test("ZeroRisk hero image resolves locally on both published routes", async ({ page }) => {
    for (const route of ["/proyectos/zerorisk.html", "/proyectos/zerorisk/"]) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      const heroImage = page.getByRole("img", { name: "Equipo técnico revisando planos de seguridad industrial" });

      await heroImage.scrollIntoViewIfNeeded();
      await expect(heroImage).toHaveAttribute("src", "/assets/projects/thumbnails/project-zerorisk.webp");
      await expect.poll(
        () => heroImage.evaluate((image: HTMLImageElement) => image.naturalWidth),
      ).toBeGreaterThan(0);
    }
  });

  test("compatibility demo assets keep their real MIME types in the root build", async ({ request }) => {
    const assets: Array<[string, string]> = [
      ["/proyectos/jbarranco/fonts/fonts.css", "text/css"],
      ["/proyectos/neighnet/stitch-tailwind.css", "text/css"],
      ["/assets/projects/ecommerce/candle.webp", "image/webp"],
      ["/assets/projects/ecommerce/coffee.webp", "image/webp"],
      ["/assets/projects/ecommerce/notebook.webp", "image/webp"],
      ["/proyectos/zeroplague/assets/css/styles.css", "text/css"],
      ["/proyectos/tailwind.generated.css", "text/css"],
      ["/proyectos/quoteConfig.js", "javascript"],
      ["/proyectos/zeroatelier-csp.js", "javascript"],
      ["/proyectos/zerorisk/zero-risk-tailwind.css", "text/css"],
      ["/proyectos/contact-demo.js", "javascript"],
      ["/proyectos/zero-risk-shader.js", "javascript"],
    ];

    for (const [path, expectedMime] of assets) {
      const response = await request.get(path);
      expect(response.status(), path).toBe(200);
      expect(response.headers()["content-type"], path).toContain(expectedMime);
    }
  });

  test("ZeroShop local catalog adds a product to the persistent demo cart", async ({ page }) => {
    const dataRequests: string[] = [];
    page.on("request", (request) => {
      if (["fetch", "xhr"].includes(request.resourceType())) dataRequests.push(request.url());
    });

    await page.addInitScript(() => {
      localStorage.setItem("zerocode-cookie-consent-v1", JSON.stringify({
        necessary: true,
        analytics: false,
        savedAt: new Date().toISOString(),
      }));
    });
    await page.goto("/proyectos/zeroshop/", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("dialog", { name: "Preferencias de privacidad" })).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Catálogo" })).toBeVisible();
    const productImages = page.locator("img");
    await productImages.evaluateAll((images) => {
      images.forEach((image) => {
        if (image instanceof HTMLImageElement) image.loading = "eager";
      });
    });
    await expect.poll(
      () => productImages.evaluateAll((images) => images.filter(
        (image) => !(image instanceof HTMLImageElement) || !image.complete || image.naturalWidth === 0,
      ).length),
      { timeout: 10_000 },
    ).toBe(0);
    await page.getByRole("button", { name: "Añadir Mochila Urbana Impermeable - Eco Canvas a la cesta" }).click({ force: true });
    await page.getByRole("button", { name: "Abrir cesta \(1\)" }).click();
    await expect(page.getByRole("heading", { name: "Tu Cesta (1)" })).toBeVisible();
    await expect(page.getByText("Mochila Urbana Impermeable - Eco Canvas").last()).toBeVisible();

    expect(dataRequests).toEqual([]);
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem("ecommerce_cart") || "[]"))).toMatchObject([
      { id: 1, quantity: 1 },
    ]);
  });

  test("Zero Chaos opens contact from its integrated home and returns without sending data", async ({ page }) => {
    const dataRequests: string[] = [];
    const pageErrors: string[] = [];
    await page.addInitScript(() => {
      localStorage.setItem("zerocode-cookie-consent-v1", JSON.stringify({
        necessary: true,
        analytics: false,
        savedAt: new Date().toISOString(),
      }));
    });
    page.on("request", (request) => {
      if (["fetch", "xhr"].includes(request.resourceType())) dataRequests.push(request.url());
    });
    page.on("pageerror", (error) => pageErrors.push(error.message));

    const response = await page.goto("/proyectos/zero-chaos/", { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBeLessThan(400);
    await expect(page.getByRole("heading", { name: /el espacio que imaginas\. la obra, bajo control\./i })).toBeVisible();
    await page.getByRole("link", { name: "Cuéntanos tu proyecto" }).click();
    await expect(page).toHaveURL(/\/proyectos\/zero-chaos\/contacto\/?$/);
    await expect(page.getByRole("heading", { name: /tu idea merece un buen comienzo/i })).toBeVisible();
    await expect(page.locator('a[href^="mailto:"]')).toHaveCount(3);
    await expect(page.locator('a[href^="mailto:"]').first()).toHaveAttribute("href", /^mailto:/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2)).toBe(true);

    await page.getByRole("link", { name: /volver a zerochaos/i }).click();
    await expect(page).toHaveURL(/\/proyectos\/zero-chaos\/?$/);
    await expect(page.getByRole("heading", { name: /el espacio que imaginas\. la obra, bajo control\./i })).toBeVisible();
    expect(dataRequests).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test("Zero Chaos routes services, inspiration and about pages back to contact", async ({ page }) => {
    const pageErrors: string[] = [];
    await page.addInitScript(() => {
      localStorage.setItem("zerocode-cookie-consent-v1", JSON.stringify({
        necessary: true,
        analytics: false,
        savedAt: new Date().toISOString(),
      }));
    });
    page.on("pageerror", (error) => pageErrors.push(error.message));

    const home = await page.goto("/proyectos/zero-chaos/", { waitUntil: "domcontentloaded" });
    expect(home?.status()).toBeLessThan(400);
    await expect(page.getByRole("heading", { name: /el espacio que imaginas/i })).toBeVisible();

    await page.getByRole("link", { name: "Reformas integrales" }).first().click();
    await expect(page).toHaveURL(/\/proyectos\/zero-chaos\/reformas-integrales-madrid\/?$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.getByRole("link", { name: /zero chaos/i }).click();
    await expect(page).toHaveURL(/\/proyectos\/zero-chaos\/?$/);

    await page.getByRole("link", { name: "Proyectos" }).first().click();
    await expect(page).toHaveURL(/\/proyectos\/zero-chaos\/proyectos\/?$/);
    await expect(page.getByRole("heading", { name: /espacios con otra perspectiva/i })).toBeVisible();
    await expect(page.getByText(/no representan proyectos realizados/i)).toBeVisible();
    await page.getByRole("link", { name: "Cuéntanos tu idea" }).click();
    await expect(page).toHaveURL(/\/proyectos\/zero-chaos\/contacto\/?$/);

    await page.getByRole("link", { name: /volver a zerochaos/i }).click();
    await page.getByRole("link", { name: "Sobre nosotros" }).first().click();
    await expect(page).toHaveURL(/\/proyectos\/zero-chaos\/sobre-nosotros\/?$/);
    await expect(page.getByRole("heading", { name: /menos ruido\. más intención/i })).toBeVisible();
    await page.getByRole("link", { name: "Hablemos de tu proyecto" }).click();
    await expect(page).toHaveURL(/\/proyectos\/zero-chaos\/contacto\/?$/);
    await expect(page.getByRole("heading", { name: /tu idea merece un buen comienzo/i })).toBeVisible();

    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2)).toBe(true);
    expect(pageErrors).toEqual([]);
  });

  test("Zero Chaos blog renders Markdown headings and the unknown-article state", async ({ page }) => {
    const pageErrors: string[] = [];
    await page.addInitScript(() => {
      localStorage.setItem("zerocode-cookie-consent-v1", JSON.stringify({
        necessary: true,
        analytics: false,
        savedAt: new Date().toISOString(),
      }));
    });
    page.on("pageerror", (error) => pageErrors.push(error.message));
    await page.goto("/proyectos/zero-chaos/blog", { waitUntil: "domcontentloaded" });

    await expect(page.getByRole("heading", { level: 1, name: /Blog de Reformas/ })).toBeVisible();
    await page.getByRole("link", { name: /Leer más/ }).first().click();
    await expect(page).toHaveURL(/\/proyectos\/zero-chaos\/blog\/consejos-reforma-integral-sin-estres\/?$/);
    await expect(page.getByRole("heading", { level: 2, name: "Planificación: El Secreto del Éxito" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 3, name: "1. Define un presupuesto real" })).toBeVisible();
    await expect(page.locator("h3").filter({ hasText: "1. Define un presupuesto real" })).not.toContainText("#");
    await expect(page.getByRole("link", { name: "Pide Presupuesto Gratis" })).toHaveAttribute(
      "href", "/proyectos/zero-chaos/contacto",
    );

    await page.goto("/proyectos/zero-chaos/blog/no-existe", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1, name: "Artículo no encontrado" })).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("Zero Chaos borough route renders configured local content and redirects unknown slugs", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("zerocode-cookie-consent-v1", JSON.stringify({
        necessary: true,
        analytics: false,
        savedAt: new Date().toISOString(),
      }));
    });

    await page.goto("/proyectos/zero-chaos/reformas-madrid/chamberi", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Chamberí.");
    await expect(page.getByRole("link", { name: "Hablar de mi espacio" })).toHaveAttribute(
      "href", "/proyectos/zero-chaos/contacto",
    );
    await expect(page.getByRole("img", { name: "Imagen de inspiración para una vivienda en Madrid" })).toBeVisible();

    await page.goto("/proyectos/zero-chaos/reformas-madrid/no-existe", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/proyectos\/zero-chaos\/?$/);
    await expect(page.locator("main h1")).toBeVisible();
  });

  test("ZeroAtelier gallery filters and project details transfer to the quote", async ({ page }) => {
    const requests: string[] = [];
    await page.route(/https:\/\/(lh3\.googleusercontent\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)\//, (route) => route.abort());
    await page.route(/https:\/\/(maps\.googleapis\.com|www\.google\.com\/maps)\//, (route) => route.abort());
    await page.route("https://cdn.tailwindcss.com/**", (route) => route.fulfill({
      status: 200,
      contentType: "application/javascript",
      body: "window.tailwind = { config: {} };",
    }));
    page.on("request", (request) => {
      if (["fetch", "xhr"].includes(request.resourceType())) requests.push(request.url());
    });

    await page.goto("/proyectos/zeroatelier/", { waitUntil: "domcontentloaded" });
    const items = page.locator("#gallery-grid .gallery-item");
    const itemCount = await items.count();
    expect(itemCount).toBeGreaterThan(0);

    await page.locator("#gallery-filter-buttons").getByRole("button", { name: "Deporte" }).click();
    const visibleSports = await items.evaluateAll((elements) => elements.filter((item) => {
      const category = item.getAttribute("data-category") ?? "";
      return category.split(/\s+/).includes("deporte") && getComputedStyle(item).display !== "none";
    }).length);
    expect(visibleSports).toBeGreaterThan(0);
    await expect(items.filter({ has: page.getByRole("heading", { name: "Medalla y Dorsal de Competición" }) })).toBeVisible();
    await page.locator("#gallery-filter-buttons").getByRole("button", { name: "Todo" }).click();
    expect(await items.evaluateAll((elements) => elements.filter((item) => getComputedStyle(item).display !== "none").length)).toBe(itemCount);

    const firstCard = items.first();
    if (await page.evaluate(() => matchMedia("(hover: hover) and (pointer: fine)").matches)) {
      await firstCard.hover();
    }
    await firstCard.getByRole("button", { name: "Ver detalle" }).click();
    await expect(page.locator("#project-modal")).toBeVisible();
    const projectTitle = await page.locator("#modal-title").innerText();
    await page.locator("#project-modal").getByRole("link", { name: "Quiero algo similar" }).click();
    await expect(page.locator("#project-modal")).toBeHidden();
    await expect(page.locator("#form-notas")).toHaveValue(new RegExp(projectTitle));
    expect(requests).toEqual([]);
  });

  test("ZeroAtelier configurator and quote form stay local and validate required fields", async ({ page }) => {
    const dataRequests: string[] = [];
    const pageErrors: string[] = [];
    await page.route("**/proyectos/zeroatelier.html", enforceStrictScriptPolicy);
    await page.route(/https:\/\/(lh3\.googleusercontent\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)\//, (route) => route.abort());
    await page.route(/https:\/\/(maps\.googleapis\.com|www\.google\.com\/maps)\//, (route) => route.abort());
    await page.route("https://cdn.tailwindcss.com/**", (route) => route.fulfill({
      status: 200,
      contentType: "application/javascript",
      body: "window.tailwind = { config: {} };",
    }));
    page.on("request", (request) => {
      if (["fetch", "xhr"].includes(request.resourceType())) dataRequests.push(request.url());
    });
    page.on("pageerror", (error) => pageErrors.push(error.message));
    await page.goto("/proyectos/zeroatelier.html", { waitUntil: "domcontentloaded" });
    expect(await page.locator("*[onclick], *[onchange], *[onsubmit]").count()).toBe(0);

    await page.locator("#configurador").getByRole("button", { name: "Wengué Oscuro" }).click();
    await page.locator("#configurador").getByRole("button", { name: "Crema" }).click();
    await page.locator('#configurador input[value="anti-reflejo"]').check();
    await expect(page.locator("#preview-caption")).toContainText("Madera Oscura Wengué");
    await expect(page.locator("#preview-caption")).toContainText("Crema Cálido");
    await expect(page.locator("#preview-caption")).toContainText("Antirreflejante de alta definición");

    await page.locator("#configurador").getByRole("button", { name: "Pedir presupuesto con estas opciones" }).click();
    await expect(page.locator("#form-config-specs")).toBeVisible();
    await expect(page.locator("#form-config-text")).toContainText("Madera Oscura Wengué");
    await expect(page.locator("#form-notas")).toHaveValue(/Configuración visualizador:/);

    const form = page.locator("#quote-form");
    await form.locator('button[type="submit"]').click();
    await expect(page.locator("#form-success-banner")).toBeHidden();
    await expect(page.locator("#form-nombre")).toBeFocused();

    await page.locator("#form-nombre").fill("Prueba QA");
    await page.locator("#form-telefono").fill("+34 600 000 000");
    await page.locator("#form-email").fill("correo-invalido");
    await page.locator("#form-tipo").selectOption("obra-arte");
    await page.locator("#form-alto").fill("80");
    await page.locator("#form-rgpd").check();
    await form.locator('button[type="submit"]').click();
    await expect(page.locator("#form-success-banner")).toBeHidden();
    await expect(page.locator("#form-email")).toBeFocused();

    await page.locator("#form-email").fill("qa@example.invalid");
    await page.locator("#form-ancho").fill("4");
    await form.locator('button[type="submit"]').click();
    await expect(page.locator("#form-success-banner")).toBeHidden();
    await expect(page.locator("#form-ancho")).toBeFocused();

    await page.locator("#form-ancho").fill("60");
    await form.locator('button[type="submit"]').click();
    await expect(page.getByRole("heading", { name: "¡Solicitud simulada con éxito!" })).toBeVisible();
    expect(dataRequests).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(await page.evaluate(() => ({ local: Object.keys(localStorage), session: Object.keys(sessionStorage) }))).toEqual({ local: [], session: [] });
  });

  test("ZeroRisk remains usable offline from third parties and confirms a local simulation", async ({ page }) => {
    const dataRequests: string[] = [];
    const externalRequests: string[] = [];
    const pageErrors: string[] = [];
    const appOrigin = new URL(process.env.PORTFOLIO_PREVIEW_BASE_URL ?? "http://127.0.0.1:4173").origin;
    await page.route("**/proyectos/zerorisk.html", enforceStrictScriptPolicy);
    await page.route(
      (url) => url.protocol === "https:" && url.origin !== appOrigin,
      (route) => {
        externalRequests.push(route.request().url());
        return route.abort();
      },
    );
    page.on("pageerror", (error) => pageErrors.push(error.message));
    page.on("request", (request) => {
      if (["fetch", "xhr"].includes(request.resourceType())) dataRequests.push(request.url());
    });

    await page.goto("/proyectos/zerorisk.html", { waitUntil: "domcontentloaded" });
    const form = page.locator("#contact-advisory-form");
    const feedback = page.locator("#form-feedback");
    await expect(feedback).toBeHidden();

    await form.locator('button[type="submit"]').click();
    await expect(feedback).toBeHidden();
    await expect(page.locator("#contact-name")).toBeFocused();

    await page.locator("#contact-name").fill("Prueba QA");
    await page.locator("#contact-company").selectOption("energia");
    await page.locator("#contact-email").fill("correo-invalido");
    await page.locator("#contact-phone").fill("+34 600 000 000");
    await page.locator("#contact-consent").check();
    await form.locator('button[type="submit"]').click();
    await expect(feedback).toBeHidden();
    await expect(page.locator("#contact-email")).toBeFocused();

    await page.locator("#contact-email").fill("qa@example.invalid");
    await form.locator('button[type="submit"]').click();
    await expect(feedback).toContainText("No se han enviado ni guardado tus datos");
    await expect(feedback).toContainText("nadie contactará");
    expect(dataRequests).toEqual([]);
    expect(externalRequests).toEqual([]);
    expect(await page.evaluate(() => ({ local: Object.keys(localStorage), session: Object.keys(sessionStorage) }))).toEqual({ local: [], session: [] });
    expect(pageErrors).toEqual([]);
  });

  test("ZeroPlague mobile navigation opens, closes with Escape, and follows an internal route", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/proyectos/zeroplague/", { waitUntil: "domcontentloaded" });
    const toggle = page.getByRole("button", { name: "Abrir menú de navegación" });
    const menu = page.locator("#mobile-menu");

    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(menu).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toBeFocused();

    await toggle.click();
    await menu.getByRole("link", { name: "Contacto" }).click();
    await expect(page).toHaveURL(/\/proyectos\/zeroplague\/contacto\.html$/);
    await expect(page.getByRole("heading", { name: "Atención Inmediata y Solicitud de Presupuesto" })).toBeVisible();
  });

  test("ZeroPlague segment selector updates panels and accessible pressed state", async ({ page }) => {
    await page.goto("/proyectos/zeroplague/", { waitUntil: "load" });
    const particulares = page.locator("#tab-btn-particulares");
    const empresas = page.locator("#tab-btn-empresas");

    await expect(particulares).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#segment-panel-particulares")).toBeVisible();
    await expect(page.locator("#segment-panel-empresas")).toBeHidden();
    await empresas.click();
    await expect(empresas).toHaveAttribute("aria-pressed", "true");
    await expect(particulares).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("#segment-panel-empresas")).toBeVisible();
    await expect(page.locator("#segment-panel-particulares")).toBeHidden();
    const businessImage = page.getByRole("img", { name: "Entorno empresarial y hostelería" });
    await businessImage.scrollIntoViewIfNeeded();
    await expect
      .poll(() => businessImage.evaluate((image: HTMLImageElement) => image.naturalWidth))
      .toBeGreaterThan(0);
    if (await page.evaluate(() => window.innerWidth < 1280)) {
      await page.getByRole("button", { name: "Abrir menú de navegación" }).click();
      await page.locator('#mobile-menu a[data-segment="particulares"]').click();
    } else {
      await page.locator('nav[aria-label="Navegación principal"] a[data-segment="particulares"]').click();
    }
    await expect(particulares).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#segment-panel-particulares")).toBeVisible();
  });

  test("ZeroPlague diagnostic form validates accessibly and never transmits or stores data", async ({ page }) => {
    const dataRequests: string[] = [];
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    page.on("request", (request) => {
      if (["fetch", "xhr"].includes(request.resourceType())) dataRequests.push(request.url());
    });

    await page.goto("/proyectos/zeroplague/contacto.html", { waitUntil: "load" });
    const form = page.locator("#contactDiagnosticForm");
    await form.locator('button[type="submit"]').click();
    await expect(page.locator("#fullName")).toBeFocused();
    await expect(page.locator("#fullName")).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByRole("alert").first()).toContainText("obligatorio");

    await page.locator("#fullName").fill("Prueba QA");
    await page.locator("#phone").fill("912 622 712");
    await page.locator("#email").fill("correo-invalido");
    await page.locator("#postalCode").fill("1234");
    await page.locator("#legalConsent").check();
    await form.locator('button[type="submit"]').click();
    await expect(page.locator("#email")).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#postalCode")).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByRole("alert")).toHaveCount(2);

    await page.locator("#email").fill("qa@example.invalid");
    await page.locator("#postalCode").fill("28001");
    await form.locator('button[type="submit"]').click();
    await expect(page.getByText(/Simulación completada: esta es una demostración comercial de Zero Plague/i)).toBeVisible();
    await expect(page.locator("#email")).not.toHaveAttribute("aria-invalid", "true");
    expect(dataRequests).toEqual([]);
    expect(await page.evaluate(() => ({ local: Object.keys(localStorage), session: Object.keys(sessionStorage) }))).toEqual({ local: [], session: [] });
    expect(pageErrors).toEqual([]);
  });

  test("ZeroPlague home and B2B forms share the validator and stay local", async ({ page }) => {
    const dataRequests: string[] = [];
    const pageErrors: string[] = [];
    await page.route("**/proyectos/zeroplague/**", async (route) => {
      if (route.request().resourceType() !== "document") {
        await route.continue();
        return;
      }
      await enforceStrictScriptPolicy(route);
    });
    page.on("pageerror", (error) => pageErrors.push(error.message));
    page.on("request", (request) => {
      if (["fetch", "xhr"].includes(request.resourceType())) dataRequests.push(request.url());
    });

    await page.goto("/proyectos/zeroplague/", { waitUntil: "load" });
    const leadForm = page.locator("#final-lead-form");
    await page.locator("#lead_nombre").fill("Prueba QA");
    await page.locator("#lead_telefono").fill("912 622 712");
    await page.locator("#lead_email").fill("qa@example.invalid");
    await page.locator("#rgpd").check();
    await leadForm.locator('button[type="submit"]').click();
    await expect(page.locator("#final-confirm")).toBeVisible();

    await page.locator("#codigo_postal").fill("28001");
    await page.locator("#telefono_diag").fill("912 622 712");
    await page.locator("#calc-form button[type=submit]").click();
    await expect(page.locator("#calc-result [data-demo-note]")).toBeVisible();

    await page.goto("/proyectos/zeroplague/empresas-y-comunidades.html", { waitUntil: "load" });
    await page.locator("#responsableInput").fill("Responsable QA");
    await page.locator("#contactoInput").fill("qa@example.invalid");
    await page.locator("#auditForm button[type=submit]").click();
    await expect(page.locator("#auditForm [data-demo-confirm]")).toBeVisible();

    expect(dataRequests).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test("home displays J.Barranco diptych, NeighNet (no space), and pricing section", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const privacyDialog = page.getByRole("dialog", { name: "Privacidad y medición de visitas" });
    await expect(privacyDialog).toBeVisible();
    await privacyDialog.getByRole("button", { name: "Rechazar", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Tecnología digital hecha con criterio." })).toBeVisible();

    const mobileMenuToggle = page.getByRole("button", { name: "Abrir menú" });
    const desktopProjectsLink = page
      .locator('nav[aria-label="Navegación principal"]')
      .getByRole("link", { name: /Proyectos/ });
    await expect
      .poll(async () => (await mobileMenuToggle.isVisible()) || (await desktopProjectsLink.isVisible()))
      .toBe(true);
    if (await mobileMenuToggle.isVisible()) {
      await mobileMenuToggle.click();
      await page.locator("header").getByRole("link", { name: /Proyectos/ }).click();
    } else {
      await desktopProjectsLink.click();
    }
    await expect(page.getByText("NeighNet", { exact: true }).first()).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("Zero Chaos", { exact: true }).first()).toBeVisible();
    await expect(page.locator("#tarifas")).toBeAttached();
  });

  test("ZeroVanity booking completes as a local simulation without sending or saving data", async ({
    page,
  }) => {
    const dataRequests: string[] = [];
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });
    page.on("request", (request) => {
      if (["fetch", "xhr"].includes(request.resourceType())) {
        dataRequests.push(`${request.resourceType()} ${request.url()}`);
      }
    });

    await page.goto("/proyectos/zerovanity/", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "Zero Vanity: peluquería y estética" })).toBeVisible();

    const rejectOptionalMeasurement = page.getByRole("button", { name: "Rechazar", exact: true });
    if (await rejectOptionalMeasurement.isVisible()) {
      await rejectOptionalMeasurement.click();
    }

    const storageBeforeBooking = await page.evaluate(() => ({
      local: Object.entries(localStorage),
      session: Object.entries(sessionStorage),
    }));

    const reserveButton = page.getByRole("button", { name: /Reservar cita/i }).first();
    await reserveButton.click();
    const bookingDialog = page.getByRole("dialog", { name: "Reserva tu Cita" });
    await expect(bookingDialog).toBeVisible();
    await expect(page.getByRole("button", { name: "Cerrar reserva" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(bookingDialog).toBeHidden();
    await expect(reserveButton).toBeFocused();

    await reserveButton.click();
    await expect(page.getByText(/Datos de ejemplo · no guardados/i)).toBeVisible();
    await page.getByRole("button", { name: /Henna raices/i }).click();
    await page.getByRole("button", { name: "Siguiente" }).click();
    await page.getByRole("button", { name: "Cualquiera disponible" }).click();
    await page.getByRole("button", { name: "Siguiente" }).click();
    await page.locator(".custom-scrollbar button").first().click();
    await page.getByRole("button", { name: "10:00" }).click();
    await page.getByRole("button", { name: "Revisar cita" }).click();

    await expect(page.getByRole("heading", { name: "Revisa tu cita de demostración" })).toBeVisible();
    await expect(page.getByText(/Servicio: Henna/)).toBeVisible();
    await expect(page.getByText(/No introduzcas datos reales/)).toBeVisible();
    await page.getByRole("button", { name: "Finalizar simulación" }).click();
    await expect(page.getByRole("heading", { name: "Simulación de reserva finalizada" })).toBeVisible();
    await expect(page.getByText(/no se ha creado una cita real ni se han guardado datos/i)).toBeVisible();

    const storageAfterBooking = await page.evaluate(() => ({
      local: Object.entries(localStorage),
      session: Object.entries(sessionStorage),
    }));
    expect(storageAfterBooking).toEqual(storageBeforeBooking);
    expect(dataRequests).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("ZeroVanity admin changes stay in the session and reset on reload", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });
    await page.goto("/proyectos/zerovanity/", { waitUntil: "domcontentloaded" });

    const rejectOptionalMeasurement = page.getByRole("button", { name: "Rechazar", exact: true });
    if (await rejectOptionalMeasurement.isVisible()) {
      await rejectOptionalMeasurement.click();
    }

    await page.getByRole("link", { name: "Acceso admin de la demo" }).click();
    await expect(page).toHaveURL(/\/proyectos\/zerovanity\/admin/);
    await expect(page.getByRole("heading", { name: "Panel de administración" })).toBeVisible();
    await expect(page.getByText("todos los datos son ficticios", { exact: false })).toBeVisible();

    const luciaRow = page.getByRole("row", { name: /Lucía Martín/ });
    await expect(luciaRow).toContainText("Pendiente");
    await luciaRow.getByRole("button", { name: "Confirmar" }).click();
    await expect(luciaRow).toContainText("Confirmada");
    await luciaRow.getByRole("button", { name: "Eliminar" }).click();
    await expect(page.getByRole("row", { name: /Lucía Martín/ })).toHaveCount(0);

    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.getByRole("row", { name: /Lucía Martín/ })).toContainText("Pendiente");
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("portfolio navigation loads the deferred contact section on demand", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const privacyDialog = page.getByRole("dialog", { name: "Privacidad y medición de visitas" });
    await expect(privacyDialog).toBeVisible();
    await privacyDialog.getByRole("button", { name: "Rechazar", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Tecnología digital hecha con criterio." })).toBeVisible();
    await expect(page.locator("section#home")).toBeVisible();
    await expect(page.locator("#contacto")).toHaveCount(0);

    const desktopRequestButton = page.getByRole("button", { name: "Pedir presupuesto" });
    const mobileMenuToggle = page.getByRole("button", { name: "Abrir menú" });
    await expect
      .poll(async () => (await desktopRequestButton.isVisible()) || (await mobileMenuToggle.isVisible()))
      .toBe(true);
    if (await desktopRequestButton.isVisible()) {
      await desktopRequestButton.click();
    } else {
      await mobileMenuToggle.click();
      await page.getByRole("button", { name: "Solicitar propuesta" }).click();
    }
    await expect(page).toHaveURL(/#contacto$/);
    await expect(page.locator("#contacto")).toBeAttached({ timeout: 15_000 });
    await expect(page.locator("#contacto")).toBeInViewport({ timeout: 15_000 });
  });
});
