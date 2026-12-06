import { expect, test } from '@playwright/test';

test.describe('InciNet published demo', () => {
  test('serves the demo and its simulation notice', async ({ page }) => {
    const response = await page.goto('/proyectos/incinet/');

    expect(response?.status()).toBe(200);
    await expect(page.getByText('Demostración con datos ficticios.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Acceder como administrador' })).toBeVisible();
  });

  test('publishes the required Hosting security headers', async ({ page }) => {
    test.skip(!process.env.PLAYWRIGHT_BASE_URL, 'Hosting response headers require a published Preview URL');
    const response = await page.goto('/proyectos/incinet/');

    expect(response?.status()).toBe(200);
    expect(response?.headers()['content-security-policy']).toContain("default-src 'self'");
    expect(response?.headers()['x-content-type-options']).toBe('nosniff');
    expect(response?.headers()['x-frame-options']).toBe('DENY');
  });

  test('guards dashboard routes and keeps its demo session in memory only', async ({ page }) => {
    const externalDataRequests: string[] = [];
    const pageErrors: string[] = [];
    const baseOrigin = new URL(process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:4173').origin;
    page.on('request', (request) => {
      if (
        new URL(request.url()).origin !== baseOrigin &&
        ['fetch', 'xhr'].includes(request.resourceType())
      ) {
        externalDataRequests.push(request.url());
      }
    });
    page.on('pageerror', (error) => pageErrors.push(error.message));

    await page.goto('/proyectos/incinet/#/admin');
    await expect(page.getByText('Demostración con datos ficticios.')).toBeVisible();
    await page.getByRole('button', { name: 'Acceder como administrador' }).click();
    await expect(page.getByRole('link', { name: 'Sala de Control' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Administración' })).toBeVisible();

    const persistedAuth = await page.evaluate(() =>
      [...Object.keys(localStorage), ...Object.keys(sessionStorage)].some((key) => /token|auth|session/i.test(key)),
    );
    expect(persistedAuth).toBe(false);
    expect(externalDataRequests).toEqual([]);
    expect(pageErrors).toEqual([]);

    await page.getByTitle('Cerrar Sesión').click();
    await expect(page.getByText('Demostración con datos ficticios.')).toBeVisible();
  });

  test('keeps published LCP and CLS within the lab thresholds', async ({ page }) => {
    test.skip(!process.env.PLAYWRIGHT_BASE_URL, 'Published Core Web Vitals require a Hosting Preview URL');

    await page.addInitScript(() => {
      const metrics = { lcp: 0, cls: 0 };
      (window as typeof window & { __qaMetrics: typeof metrics }).__qaMetrics = metrics;
      new PerformanceObserver((entries) => {
        const latest = entries.getEntries().at(-1);
        if (latest) metrics.lcp = latest.startTime;
      }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((entries) => {
        for (const entry of entries.getEntries()) {
          const shift = entry as PerformanceEntry & { hadRecentInput: boolean; value: number };
          if (!shift.hadRecentInput) metrics.cls += shift.value;
        }
      }).observe({ type: 'layout-shift', buffered: true });
    });

    await page.goto('/proyectos/incinet/');
    await expect(page.getByText('Demostración con datos ficticios.')).toBeVisible();
    await page.waitForTimeout(600);
    const metrics = await page.evaluate(() =>
      (window as typeof window & { __qaMetrics: { lcp: number; cls: number } }).__qaMetrics,
    );

    expect(metrics.lcp).toBeGreaterThan(0);
    expect(metrics.lcp).toBeLessThan(2500);
    expect(metrics.cls).toBeLessThan(0.1);
  });
});
