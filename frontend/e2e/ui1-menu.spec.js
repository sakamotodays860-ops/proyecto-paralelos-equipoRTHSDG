import { expect, test } from '@playwright/test';

test('UI.1 menu keeps its identity and all top-level entries have one destination', async ({ page }) => {
  await page.route('**/api/health', (route) => route.fulfill({ status: 200,
    contentType: 'application/json', body: '{"status":"ok"}' }));
  await page.setViewportSize({ width: 1365, height: 900 });
  await page.goto('/');
  await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'welcome');
  await expect(page.locator('.menu-title')).toContainText('CONDUCIR');
  await expect(page.locator('.menu-title')).toContainText('YACUIBA 3D');
  await expect(page.locator('[data-menu-road]')).toBeVisible();
  await expect(page.locator('[data-menu-car]')).toBeVisible();
  await expect(page.locator('.menu-mode')).toHaveCount(3);
  await expect(page.locator('.menu-actions [data-screen="urbanPractice"]')).toHaveText('PRÁCTICA TÉCNICA DE CONDUCCIÓN');
  await expect(page.locator('.menu-actions [data-screen="routes"]')).toHaveCount(0);

  await page.getByRole('button', { name: /EXAMEN TEÓRICO/ }).click();
  await expect(page.locator('[data-theory-start]')).toBeEnabled();
  await page.getByRole('button', { name: 'INICIO' }).click();
  await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'welcome');

  await page.getByRole('button', { name: /EXAMEN PRÁCTICO/ }).click();
  await expect(page.locator('.edu-practical-routes .edu-route-row')).toHaveCount(3);
  await expect(page.getByRole('button', { name: 'INICIO' })).toBeVisible();
  await page.getByRole('button', { name: 'INICIO' }).click();
  await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'welcome');
});
