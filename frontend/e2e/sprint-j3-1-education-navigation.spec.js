import { expect, test } from '@playwright/test';

test('J.3.1 entry points now return directly to the approved menu', async ({ page }) => {
  await page.route('**/api/health', (route) => route.fulfill({ status: 200,
    contentType: 'application/json', body: '{"status":"ok"}' }));
  await page.goto('/');
  await page.getByRole('button', { name: /ESTUDIAR/ }).click();
  await expect(page.getByRole('heading', { name: 'Guía de estudio de conducción' })).toBeVisible();
  await page.getByRole('button', { name: 'INICIO' }).click();
  await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'welcome');

  await page.getByRole('button', { name: /EXAMEN TEÓRICO/ }).click();
  await expect(page.getByRole('heading', { name: 'Examen teórico de conducción' })).toBeVisible();
  await expect(page.locator('[data-theory-start]')).toBeEnabled();
  await expect(page.getByText('60 de 60 preguntas elegibles')).toBeVisible();
  await page.getByRole('button', { name: 'INICIO' }).click();
  await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'welcome');

  await page.getByRole('button', { name: /EXAMEN PRÁCTICO/ }).click();
  await expect(page.locator('.edu-practical-routes .edu-route-row')).toHaveCount(3);
  await page.getByRole('button', { name: 'INICIO' }).click();
  await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'welcome');
});
