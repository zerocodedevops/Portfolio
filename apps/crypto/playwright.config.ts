import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  reporter: "list",
  use: { baseURL: "http://127.0.0.1:4176", trace: "retain-on-failure" },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile-chromium", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: "npx vite --config vite.e2e.config.ts --host 127.0.0.1 --port 4176 --strictPort",
    url: "http://127.0.0.1:4176/e2e.html",
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
