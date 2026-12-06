import { expect, test } from "@playwright/test";

const redirectedRoutes = [
  { name: "Analytics", path: "/proyectos/analytics/dashboard" },
  { name: "Crypto", path: "/proyectos/crypto" },
];

for (const route of redirectedRoutes) {
  test(`${route.name} published route redirects permanently to the portfolio`, async ({ page }) => {
    test.skip(!process.env.PLAYWRIGHT_BASE_URL, "Firebase redirects can only be verified on a Hosting Preview");

    let redirectStatus: number | undefined;
    page.on("response", (response) => {
      if (new URL(response.url()).pathname === route.path && response.status() >= 300 && response.status() < 400) {
        redirectStatus = response.status();
      }
    });

    const response = await page.goto(route.path, { waitUntil: "domcontentloaded" });
    expect(redirectStatus).toBe(301);
    expect(response?.status()).toBe(200);
    expect(new URL(page.url()).pathname).toBe("/");
  });
}
