import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : 4,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: process.env.PORTFOLIO_PREVIEW_BASE_URL ?? "http://127.0.0.1:4173",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "desktop-chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "mobile-chromium",
      use: { ...devices["Pixel 5"] },
    },
    {
      name: "desktop-firefox",
      use: { ...devices["Desktop Firefox"] },
    },
    {
      name: "desktop-webkit",
      use: { ...devices["Desktop Safari"] },
    },
  ],
  webServer: [
    {
      command: "npm --prefix apps/jbarranco-demo run dev -- --host 127.0.0.1 --port 4182 --strictPort",
      url: "http://127.0.0.1:4182/proyectos/jbarranco/",
      reuseExistingServer: !process.env.CI,
      timeout: 30000,
    },
    {
      command: "npm --prefix apps/jbarranco-demo run preview -- --host 127.0.0.1 --port 4187 --strictPort",
      url: "http://127.0.0.1:4187/proyectos/jbarranco/",
      reuseExistingServer: !process.env.CI,
      timeout: 30000,
    },
    {
      command: "npx vite apps/zeroplague --host 127.0.0.1 --port 4183 --strictPort",
      url: "http://127.0.0.1:4183/",
      reuseExistingServer: !process.env.CI,
      timeout: 30000,
    },
    {
      command: "npm --prefix apps/zeroshop run dev -- --host 127.0.0.1 --port 4184 --strictPort",
      url: "http://127.0.0.1:4184/proyectos/zeroshop/",
      reuseExistingServer: !process.env.CI,
      timeout: 30000,
    },
    {
      command: "npm --prefix apps/zero-chaos run build && node apps/zero-chaos/scripts/prepare-qa-preview.mjs && npx vite preview --outDir apps/zero-chaos/build/client --host 127.0.0.1 --port 4185 --strictPort",
      url: "http://127.0.0.1:4185/reformas/",
      reuseExistingServer: !process.env.CI,
      timeout: 30000,
    },
    {
      command: "npx vite preview --outDir dist --port 4173 --host 127.0.0.1",
      url: "http://127.0.0.1:4173",
      reuseExistingServer: !process.env.CI,
      timeout: 30000,
    },
    {
      command: "npm --prefix apps/NeghNetZ run build && npm --prefix apps/NeghNetZ run preview -- --host 127.0.0.1 --port 4174 --strictPort",
      url: "http://127.0.0.1:4174/proyectos/neighnet/",
      reuseExistingServer: !process.env.CI,
      timeout: 30000,
    },
    {
      command: "npx vite build --config apps/analytics/vite.e2e.config.ts && npx vite preview --config apps/analytics/vite.e2e.config.ts --host 127.0.0.1 --port 4175 --strictPort",
      url: "http://127.0.0.1:4175/e2e.html",
      reuseExistingServer: !process.env.CI,
      timeout: 30000,
    },
    {
      command: "npx vite build --config apps/crypto/vite.e2e.config.ts && npx vite preview --config apps/crypto/vite.e2e.config.ts --host 127.0.0.1 --port 4176 --strictPort",
      url: "http://127.0.0.1:4176/e2e.html",
      reuseExistingServer: !process.env.CI,
      timeout: 30000,
    },
    {
      command: "npm --prefix apps/zerovanity run build && npx vite preview apps/zerovanity --outDir dist --host 127.0.0.1 --port 4177 --strictPort",
      url: "http://127.0.0.1:4177/",
      reuseExistingServer: !process.env.CI,
      timeout: 30000,
    },
    {
      command: "npm --prefix apps/zeroshop run preview -- --host 127.0.0.1 --port 4178 --strictPort",
      url: "http://127.0.0.1:4178/proyectos/zeroshop/",
      reuseExistingServer: !process.env.CI,
      timeout: 30000,
    },
    {
      command: "npm --prefix apps/zerodelay run preview -- --host 127.0.0.1 --port 4179 --strictPort",
      url: "http://127.0.0.1:4179/zerodelay/",
      reuseExistingServer: !process.env.CI,
      timeout: 30000,
    },
    {
      command: "npm --prefix apps/portfolio run preview -- --host 127.0.0.1 --port 4180 --strictPort",
      url: "http://127.0.0.1:4180/",
      reuseExistingServer: !process.env.CI,
      timeout: 30000,
    },
    {
      command: "npx vite apps/zerorisk --host 127.0.0.1 --port 4186 --strictPort",
      url: "http://127.0.0.1:4186/",
      reuseExistingServer: !process.env.CI,
      timeout: 30000,
    },
  ],
});
