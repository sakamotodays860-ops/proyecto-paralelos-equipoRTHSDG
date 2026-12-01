import { mkdir } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

const output = `artifacts/playwright/sprint_j3_7/smoke-${Date.now()}`;

test('smoke: approved menu, study entry, arcade and settings remain reachable', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.route('**/api/health', (route) => route.fulfill({ status: 200,
    contentType: 'application/json', body: '{"status":"ok"}' }));
  await mkdir(output, { recursive: true });
  await page.goto('/');
  await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'welcome');
  await expect(page.locator('[data-menu-car]')).toBeVisible();
  await page.screenshot({ path: `${output}/01-menu.png`, fullPage: true });

  await page.getByRole('button', { name: /ESTUDIAR/ }).click();
  await expect(page.getByRole('heading', { name: 'Guía de estudio de conducción' })).toBeVisible();
  await page.getByRole('button', { name: 'INICIO' }).click();
  await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'welcome');

  await page.getByRole('button', { name: 'Configuración' }).click();
  await expect(page.getByRole('dialog', { name: 'Configuración' })).toBeVisible();
  await page.getByRole('button', { name: 'Cancelar' }).click();
  await page.getByRole('button', { name: 'Modo arcade' }).click();
  await expect(page.getByRole('heading', { name: 'NEON RUSH' })).toBeVisible();
  await page.getByRole('button', { name: /Volver al menú principal/ }).click();
  await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'welcome');
  expect(errors).toEqual([]);
});
