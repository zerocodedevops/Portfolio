import { expect, test } from "@playwright/test";

test.describe("Exploratory checks — published J.Barranco demo", () => {
  test.skip(
    !process.env.PLAYWRIGHT_BASE_URL,
    "Exploratory checks target the deployed Hosting Preview",
  );

  test("rapid admin view changes leave a usable dashboard", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto("/proyectos/jbarranco/", { waitUntil: "domcontentloaded" });
    await page.getByTestId("quick-login-admin").click();
    await expect(page).toHaveURL(/\/proyectos\/jbarranco\/admin$/);

    for (const view of ["Clientes", "Panel de Control", "Inventario", "Panel de Control"]) {
      await page.getByRole("link", { name: view === "Inventario" ? /^Inventario/ : view, exact: view !== "Inventario" }).click();
      await expect(page.locator("main")).toBeVisible();
    }

    await expect(page.getByText("Panel Financiero y Control")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("client document downloads clearly explain the demo restriction", async ({ page }) => {
    await page.goto("/proyectos/jbarranco/", { waitUntil: "domcontentloaded" });
    await page.getByTestId("quick-login-cliente").click();
    await page.getByRole("link", { name: "Mis Documentos", exact: true }).click();

    await expect(page.getByTestId("client-documents-demo-disabled")).toContainText(
      "deshabilitada en este entorno de demostración",
    );
    await expect(page.locator('a[href$=".pdf"]')).toHaveCount(0);
  });

  test("an empty employee stock request is blocked by field validation", async ({ page }) => {
    await page.goto("/proyectos/jbarranco/", { waitUntil: "domcontentloaded" });
    await page.getByTestId("quick-login-empleado").click();
    await page.getByRole("link", { name: "Inventario", exact: true }).click();

    await expect(page.getByText("Mis Solicitudes")).toBeVisible();
    const requestCountBefore = await page.locator("main").getByRole("listitem").count();
    await page.getByRole("button", { name: "Enviar Solicitud" }).click();
    await expect(page.locator("#clienteId")).toHaveJSProperty("validity.valid", false);
    await expect(page.locator("main").getByRole("listitem")).toHaveCount(requestCountBefore);
  });
});
