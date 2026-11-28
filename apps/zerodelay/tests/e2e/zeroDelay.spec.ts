import { expect, test } from '@playwright/test';

test('the active planner validates required fields and reports its local simulation', async ({ page }) => {
  const externalRequests: string[] = [];
  const pageErrors: string[] = [];
  page.on('request', (request) => {
    if (['fetch', 'xhr'].includes(request.resourceType())) {
      externalRequests.push(request.url());
    }
  });
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1, name: /tu mudanza, bien pensada/i })).toBeVisible();

  const form = page.locator('#quoteForm');
  const origin = form.locator('#origen');
  const destination = form.locator('#destino');
  await expect(origin).toHaveAttribute('required', '');
  await expect(destination).toHaveAttribute('required', '');

  await form.getByRole('button', { name: /preparar consulta/i }).click();
  await expect(origin).toBeFocused();
  await expect(form.getByRole('status')).toHaveCount(0);

  await origin.fill('Madrid');
  await destination.fill('Valencia');
  await form.locator('#tipo_servicio').selectOption('Traslado de oficina');
  await form.getByRole('button', { name: /preparar consulta/i }).click();

  await expect(form.getByRole('status')).toHaveText(/no se ha enviado ni almacenado/i);
  await expect(origin).toHaveValue('');
  await expect(destination).toHaveValue('');
  expect(externalRequests).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test('the mobile menu opens, navigates to services, and closes after selecting a link', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  const menu = page.locator('details').first();
  const summary = menu.locator('summary');

  await summary.click();
  await expect(menu).toHaveAttribute('open', '');
  await menu.getByRole('link', { name: 'Servicios' }).click();
  await expect(page).toHaveURL(/#servicios$/);
  await expect(menu).not.toHaveAttribute('open', '');
  await expect(page.locator('#servicios')).toBeVisible();
  expect(pageErrors).toEqual([]);
});
