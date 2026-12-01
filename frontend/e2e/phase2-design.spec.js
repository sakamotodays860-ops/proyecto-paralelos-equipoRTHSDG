import { expect, test } from '@playwright/test';

test('approved main menu and educational entries remain responsive across viewports', async ({ page }) => {
  await page.route('**/api/health', (route) => route.fulfill({ status: 200,
    contentType: 'application/json', body: '{"status":"ok"}' }));
  for (const viewport of [{ width: 1366, height: 768 }, { width: 390, height: 844 }, { width: 1920, height: 1080 }]) {
    await page.setViewportSize(viewport);
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /CONDUCIR YACUIBA 3D/ })).toBeVisible();
    await expect(page.locator('[data-menu-car]')).toBeVisible();
    await expect(page.getByRole('button', { name: /PRÁCTICA TÉCNICA DE CONDUCCIÓN/ })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  // Keep the navigation assertions at the baseline desktop viewport after checking responsive layouts.
  await page.setViewportSize({ width: 1366, height: 768 });
  await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'welcome');
  await page.getByRole('button', { name: /ESTUDIAR/ }).click();
  await expect(page.getByRole('heading', { name: 'Guía de estudio de conducción' })).toBeVisible();
  await expect(page.locator('[data-study-chapter]')).toHaveCount(10);
  await page.getByRole('button', { name: 'INICIO' }).click();
  await page.locator('.menu-mode[data-screen="practicalExam"]').click();
  await expect(page.locator('.edu-practical-routes .edu-route-row')).toHaveCount(3);
});
