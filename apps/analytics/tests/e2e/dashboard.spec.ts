import { expect, test } from "@playwright/test";

const responseData = {
  kpi: {
    totalSales: { title: "Total Sales", value: 1284, change: 12, trend: "up" },
    totalRevenue: { title: "Revenue", value: "€42,500", change: 8, trend: "up" },
    conversionRate: { title: "Conversion", value: "3.8%", change: 1, trend: "up" },
    activeUsers: { title: "Active Users", value: "2,410", change: 4, trend: "up" },
  },
  salesTrend: [{ date: "2026-11-27", sales: 24, revenue: 1200 }],
  revenueByDevice: [{ device: "Mobile", value: 60, color: "#b6a1e5" }],
  conversionFunnel: [{ name: "Visitors", count: 1200, dropOff: 0 }],
};

test.beforeEach(async ({ page }) => {
  await page.route("**/api/analytics/dashboard?**", async (route) => {
    await route.fulfill({ json: responseData });
  });
});

test("logs in to the dashboard, changes segment and signs out", async ({ page }) => {
  const apiRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/api/analytics/dashboard")) apiRequests.push(request.url());
  });
  await page.goto("/e2e.html");
  await page.getByPlaceholder("Username").fill("QA Analyst");
  await page.getByPlaceholder("Password").fill("local-demo");
  await page.getByRole("button", { name: "Initialize Session" }).click();
  await expect(page.getByText("QA Analyst", { exact: true })).toBeVisible();
  await expect(page.getByText("1284€", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "MÓVIL", exact: true }).click();
  await expect.poll(() => apiRequests.some((url) => url.includes("segment=mobile"))).toBe(true);
  await expect(page.getByRole("button", { name: "MÓVIL", exact: true })).toHaveCSS("background-color", "rgb(182, 161, 229)");
  await page.getByTitle("Log Out").click();
  await expect(page.getByPlaceholder("Username")).toBeVisible();
  expect(apiRequests.length).toBeGreaterThanOrEqual(2);
});
