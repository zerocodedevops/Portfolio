import { expect, test } from "@playwright/test";
import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const publicUnits: Array<{ unit: string; path: string; frame?: boolean; firebaseRewrite?: string }> = [
  { unit: "Portfolio", path: "http://127.0.0.1:4180/" },
  { unit: "J.Barranco Demo", path: "http://127.0.0.1:4187/proyectos/jbarranco/" },
  { unit: "NeighNetZ Demo", path: "http://127.0.0.1:4174/proyectos/neighnet/", frame: true },
  { unit: "Analytics", path: "http://127.0.0.1:4175/e2e.html" },
  { unit: "Crypto", path: "http://127.0.0.1:4176/e2e.html" },
  { unit: "ZeroVanity Standalone Demo", path: "http://127.0.0.1:4177/" },
  { unit: "ZeroShop Standalone Demo", path: "http://127.0.0.1:4178/proyectos/zeroshop/" },
  { unit: "ZeroDelay", path: "http://127.0.0.1:4179/zerodelay/" },
  { unit: "Zero Chaos", path: "/reformas/", firebaseRewrite: "dist/reformas/reformas/index.html" },
  { unit: "ZeroPlague", path: "/proyectos/zeroplague/" },
  { unit: "ZeroAtelier", path: "/proyectos/zeroatelier/" },
  { unit: "ZeroRisk", path: "/proyectos/zerorisk.html" },
];

const PERFORMANCE_LIMITS = { lcpMs: 2_500, cls: 0.1 };

test.describe("Performance lab — current Hosting artifact", () => {
  for (const { unit, path, frame, firebaseRewrite } of publicUnits) {
    test(`${unit}: records navigation, paint, layout shift, resources and long tasks`, async ({ page }, testInfo) => {
      test.skip(
        !["desktop-chromium", "mobile-chromium"].includes(testInfo.project.name),
        "Performance baseline uses Chromium desktop and mobile only",
      );
      const session = await page.context().newCDPSession(page);
      await session.send("Network.enable");
      if (testInfo.project.name === "mobile-chromium") {
        await session.send("Emulation.setCPUThrottlingRate", { rate: 4 });
        await session.send("Network.emulateNetworkConditions", {
          offline: false,
          latency: 150,
          downloadThroughput: (1.6 * 1024 * 1024) / 8,
          uploadThroughput: (750 * 1024) / 8,
          connectionType: "cellular3g",
        });
      }

      if (unit === "Analytics") {
        await page.route("**/api/analytics/dashboard?**", (route) => route.fulfill({ json: {
          kpi: {
            totalSales: { title: "Total Sales", value: 1284, change: 12, trend: "up" },
            totalRevenue: { title: "Revenue", value: "€42,500", change: 8, trend: "up" },
            conversionRate: { title: "Conversion", value: "3.8%", change: 1, trend: "up" },
            activeUsers: { title: "Active Users", value: "2,410", change: 4, trend: "up" },
          },
          salesTrend: [],
          revenueByDevice: [],
          conversionFunnel: [],
        } }));
      }
      if (unit === "Crypto") {
        await page.route("**/api.coingecko.com/api/v3/coins/**", (route) => route.fulfill({ json: { prices: [], market_caps: [], total_volumes: [] } }));
        await page.route("**/api.coingecko.com/api/v3/global", (route) => route.fulfill({ json: {
          data: { total_market_cap: { usd: 0 }, total_volume: { usd: 0 }, market_cap_percentage: { btc: 0, eth: 0 }, market_cap_change_percentage_24h_usd: 0 },
        } }));
        await page.route("**/api.coingecko.com/api/v3/search/trending", (route) => route.fulfill({ json: { coins: [] } }));
        await page.route("**/api.coingecko.com/api/v3/coins/markets?**", (route) => route.fulfill({ json: [] }));
      }
      if (firebaseRewrite) {
        await page.route(`**${path}`, (route) => route.fulfill({ path: resolve(firebaseRewrite) }));
      }

      await page.addInitScript(() => {
        const qa = {
          lcp: null as number | null,
          lcpElement: null as {
            tag: string; id: string; classes: string; size: number; text: string;
            src: string; naturalWidth: number; naturalHeight: number;
            renderTime: number; loadTime: number;
          } | null,
          cls: 0,
          clsSessionValue: 0,
          clsSessionStart: 0,
          clsLastShift: 0,
          clsHasShift: false,
          shifts: [] as Array<{ startTime: number; value: number; sources: string[] }>,
          longTaskMs: 0,
          longTasks: [] as Array<{ startTime: number; duration: number; source: string }>,
        };
        Object.assign(window, { __performanceQa: qa });

        try {
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              qa.lcp = entry.startTime;
              const candidate = entry as PerformanceEntry & { element?: Element; size?: number };
              const element = candidate.element;
              const classes = element && typeof element.className === "string"
                ? element.className.trim().split(/\s+/).slice(0, 3).join(".")
                : "";
              qa.lcpElement = element ? {
                tag: element.tagName.toLowerCase(),
                id: element.id,
                classes,
                size: candidate.size ?? 0,
                text: (element.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 100),
                src: element instanceof HTMLImageElement ? element.currentSrc : "",
                naturalWidth: element instanceof HTMLImageElement ? element.naturalWidth : 0,
                naturalHeight: element instanceof HTMLImageElement ? element.naturalHeight : 0,
                renderTime: candidate.renderTime ?? 0,
                loadTime: candidate.loadTime ?? 0,
              } : null;
            }
          }).observe({ type: "largest-contentful-paint", buffered: true });
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              const shift = entry as LayoutShift;
              if (shift.hadRecentInput) continue;
              const withinSession = qa.clsHasShift && entry.startTime - qa.clsLastShift < 1_000 &&
                entry.startTime - qa.clsSessionStart < 5_000;
              qa.clsSessionValue = withinSession ? qa.clsSessionValue + shift.value : shift.value;
              qa.clsSessionStart = withinSession ? qa.clsSessionStart : entry.startTime;
              qa.clsLastShift = entry.startTime;
              qa.clsHasShift = true;
              qa.cls = Math.max(qa.cls, qa.clsSessionValue);
              qa.shifts.push({
                startTime: Math.round(entry.startTime),
                value: Number(shift.value.toFixed(4)),
                sources: (shift.sources ?? []).map(({ node }) => {
                  if (!(node instanceof Element)) return "unknown";
                  const classes = typeof node.className === "string"
                    ? node.className.trim().split(/\s+/).slice(0, 3).join(".")
                    : "";
                  return `${node.tagName.toLowerCase()}${node.id ? `#${node.id}` : ""}${classes ? `.${classes}` : ""}`;
                }),
              });
            }
          }).observe({ type: "layout-shift", buffered: true });
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              qa.longTaskMs += entry.duration;
              const task = entry as PerformanceEntry & {
                attribution?: Array<{ containerSrc?: string; containerName?: string }>;
              };
              const attribution = task.attribution?.[0];
              qa.longTasks.push({
                startTime: Math.round(entry.startTime),
                duration: Math.round(entry.duration),
                source: attribution?.containerSrc || attribution?.containerName || "unknown",
              });
            }
          }).observe({ type: "longtask", buffered: true });
        } catch {
          // Unsupported entry types remain null/zero and are recorded as such.
        }
      });

      const pageErrors: string[] = [];
      page.on("pageerror", (error) => {
        pageErrors.push(error.message);
        console.log(`[PERF-PAGEERROR] ${unit}: ${error.message}`);
      });
      page.on("console", (message) => {
        if (message.type() === "error") {
          console.log(`[PERF-CONSOLE] ${unit}: ${message.text()}`);
        }
      });
      page.on("requestfailed", (request) => {
        console.log(`[PERF-REQUEST-FAILED] ${unit}: ${request.url()} — ${request.failure()?.errorText ?? "unknown"}`);
      });
      page.on("response", (resourceResponse) => {
        if (resourceResponse.status() >= 400) {
          console.log(`[PERF-HTTP-ERROR] ${unit}: ${resourceResponse.status()} ${resourceResponse.url()}`);
        }
      });
      const response = await page.goto(path, { waitUntil: "commit", timeout: 15_000 });
      expect(response?.status(), `${unit} should return a page from the current Hosting artifact`).toBe(200);
      await page.locator("body").waitFor({ state: "attached", timeout: 5_000 });
      if (frame) {
        const demoFrame = page.frameLocator('iframe[title="NeighNetZ · Iniciar sesión"]');
        await expect(demoFrame.locator("body")).toBeAttached();
        await demoFrame.getByRole("heading", { level: 1 }).first().waitFor({ state: "visible", timeout: 15_000 });
      } else {
        await page.locator("h1").first().waitFor({ state: "visible", timeout: 15_000 });
      }
      if (unit === "ZeroShop Standalone Demo") {
        await expect(page.locator("div.group").first()).toHaveCSS("opacity", "1");
      }
      // Measure a bounded window even if external assets keep the full load event pending.
      await page.waitForTimeout(2_000);
      if (process.env.TW_STYLE_CAPTURE === "1" && unit === "ZeroAtelier") {
        const generatedCss = await page.locator("style").evaluateAll((elements) =>
          elements.map((element) => element.textContent ?? "").sort((a, b) => b.length - a.length)[0] ?? "",
        );
        expect(generatedCss.length).toBeGreaterThan(10_000);
        await writeFile(
          resolve(process.cwd(), "apps/zeroatelier/tailwind.generated.css"),
          `/* Compiled from the current ZeroAtelier markup and Tailwind theme. Rebuild when utility classes change. */\n${generatedCss}\n`,
          "utf8",
        );
        console.log(`[TW-STYLE-CAPTURE] ${generatedCss.length} characters`);
      }
      if (process.env.PERF_CAPTURE === "1" && ["ZeroDelay", "Analytics", "Crypto", "ZeroAtelier"].includes(unit)) {
        await page.screenshot({ path: testInfo.outputPath(`${unit}.png`), fullPage: true });
      }

      const readMetrics = () => {
        const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;
        const resources = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
        const qa = (window as typeof window & {
          __performanceQa: {
            lcp: number | null;
            lcpElement: {
              tag: string; id: string; classes: string; size: number; text: string;
              src: string; naturalWidth: number; naturalHeight: number;
              renderTime: number; loadTime: number;
            } | null;
            cls: number;
            longTaskMs: number;
            longTasks: Array<{ startTime: number; duration: number; source: string }>;
            shifts: Array<{ startTime: number; value: number; sources: string[] }>;
          };
        }).__performanceQa;
        const bytesFor = (type: string) => resources
          .filter((entry) => entry.initiatorType === type)
          .reduce((sum, entry) => sum + entry.transferSize, 0);
        return {
          responseStartMs: Math.round(nav.responseStart),
          domContentLoadedMs: Math.round(nav.domContentLoadedEventEnd),
          loadEventMs: Math.round(nav.loadEventEnd),
          lcpMs: qa.lcp === null ? null : Math.round(qa.lcp),
          lcpElement: qa.lcpElement,
          lcpResource: qa.lcpElement?.src ? (() => {
            const imageRequest = resources.find((entry) => entry.name === qa.lcpElement?.src);
            return imageRequest ? {
              startMs: Math.round(imageRequest.startTime),
              durationMs: Math.round(imageRequest.duration),
              transferBytes: imageRequest.transferSize,
            } : null;
          })() : null,
          cls: Number(qa.cls.toFixed(4)),
          shifts: qa.shifts,
          longTaskMs: Math.round(qa.longTaskMs),
          longTasks: qa.longTasks,
          resourceCount: resources.length,
          transferBytes: resources.reduce((sum, entry) => sum + entry.transferSize, 0),
          scriptBytes: bytesFor("script"),
          stylesheetBytes: bytesFor("link"),
          imageBytes: bytesFor("img"),
          criticalResources: resources
            .filter((entry) => ["script", "link"].includes(entry.initiatorType) && entry.duration > 100)
            .slice(0, 20)
            .map((entry) => ({
              resource: new URL(entry.name).pathname,
              host: new URL(entry.name).hostname,
              type: entry.initiatorType,
              startMs: Math.round(entry.startTime),
              durationMs: Math.round(entry.duration),
              transferBytes: entry.transferSize,
            })),
          domNodes: document.getElementsByTagName("*").length,
        };
      };
      const measurementFrames = page.frames().filter((frame) =>
        frame === page.mainFrame() || frame.url() === "about:srcdoc"
      );
      const frameMetrics = await Promise.all(measurementFrames.map(async (frame) => ({
        url: frame.url(),
        ...(await frame.evaluate(readMetrics)),
      })));

      console.log(`[PERF-LAB] ${JSON.stringify({
        unit,
        project: testInfo.project.name,
        path,
        externalFrames: page.frames().map((frame) => frame.url()).filter((url) =>
          url.startsWith("http") && new URL(url).origin !== new URL(page.url()).origin
        ),
        frames: frameMetrics,
      })}`);
      expect(frameMetrics.some((metrics) => metrics.domNodes > 0)).toBe(true);
      expect(frameMetrics.reduce((count, metrics) => count + metrics.resourceCount, 0)).toBeGreaterThan(0);
      const renderedFrames = frameMetrics.filter((metrics) => metrics.domNodes > 0);
      const measuredLcpValues = renderedFrames
        .map((metrics) => metrics.lcpMs)
        .filter((lcp): lcp is number => lcp !== null);
      expect(measuredLcpValues.length, `${unit} should report LCP in at least one rendered frame`).toBeGreaterThan(0);
      expect(Math.max(...measuredLcpValues), `${unit} should meet the local LCP limit`).toBeLessThanOrEqual(PERFORMANCE_LIMITS.lcpMs);
      expect(Math.max(...renderedFrames.map((metrics) => metrics.cls)), `${unit} should meet the local CLS limit`).toBeLessThanOrEqual(PERFORMANCE_LIMITS.cls);
      expect(pageErrors, `${unit} should render without uncaught browser errors`).toEqual([]);
    });
  }
});

interface LayoutShift extends PerformanceEntry {
  hadRecentInput: boolean;
  value: number;
}
