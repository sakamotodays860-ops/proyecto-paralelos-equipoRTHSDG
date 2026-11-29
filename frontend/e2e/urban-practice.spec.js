import { test, expect } from '@playwright/test';

test('urban practice reads simulation state and safely ends the session', async ({ page }) => {
  const criticalErrors = [];
  page.on('pageerror', (error) => criticalErrors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') criticalErrors.push(message.text()); });
  await page.route('**/api/health', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"ok"}' }));
  await page.goto('/');
  await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'welcome');
  await expect(page.getByText('Las rutas de Yacuiba son candidatas OSM y no están validadas en campo.')).toHaveCount(0);
  await page.locator('.menu-actions button[data-screen="urbanPractice"]').click();
  await expect(page.getByText('Práctica de conducción — entorno técnico')).toBeVisible();
  await expect(page.getByText('Estacionamiento disponible: batería, paralelo y batería con entrada en reversa. Todos los escenarios son sintéticos y no representan lugares o reglas locales verificadas.')).toHaveCount(0);
  await expect(page.getByText('No representa Yacuiba')).toBeVisible();
  const canvas = page.locator('[data-urban-world] canvas');
  await expect(canvas).toBeVisible({ timeout: 30_000 });
  await expect.poll(() => canvas.evaluate((element) => Boolean(element.getContext('webgl2') || element.getContext('webgl')))).toBe(true);

  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await expect(page.locator('[data-session-status]')).toHaveText('Conduciendo');
  await page.keyboard.down('w');
  await expect.poll(async () => Number(await page.locator('[data-speed]').textContent())).toBeGreaterThan(0);
  await page.keyboard.up('w');
  await page.keyboard.press('q');
  await expect(page.locator('[data-signal]')).toHaveText('Izquierda');
  await expect(page.locator('[data-indicator="left"]')).toHaveText('●');
  await page.getByRole('button', { name: /Direccional der/ }).click();
  await expect(page.locator('[data-signal]')).toHaveText('Derecha');
  await page.getByRole('button', { name: /Luces · L/ }).click();
  await expect(page.locator('[data-lights]')).toHaveText('Encendidas');

  await page.getByRole('button', { name: 'Pausar' }).click();
  await expect(page.locator('[data-session-status]')).toHaveText('En pausa');
  await page.getByRole('button', { name: 'Reanudar' }).click();
  await expect(page.locator('[data-session-status]')).toHaveText('Conduciendo');
  await page.getByRole('button', { name: 'Abandonar' }).click();
  await expect(page.locator('[data-session-status]')).toHaveText('Abandonada');
  await page.getByRole('button', { name: 'Reiniciar' }).click();
  await expect(page.locator('[data-session-status]')).toHaveText('Preparación');
  await page.getByRole('button', { name: 'INICIO' }).click();
  await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'welcome');
  await expect(page.locator('[data-urban-world] canvas')).toHaveCount(0);

  await page.keyboard.press('Tab');
  await expect(page.locator(':focus')).toBeVisible();
  expect(criticalErrors).toEqual([]);
});
