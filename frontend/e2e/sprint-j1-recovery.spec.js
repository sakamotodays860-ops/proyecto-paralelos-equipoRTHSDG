import { mkdir } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

const output = `artifacts/playwright/sprint_j_1/run-${Date.now()}`;

test('a geographic road-edge blockage offers explicit safe recovery without completing the route', async ({ page }) => {
  test.setTimeout(90_000);
  await page.route('**/api/health', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"ok"}' }));
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  await page.locator('.menu-mode[data-screen="practicalExam"]').click();
  await expect(page.getByRole('heading', { name: 'Examen práctico' })).toBeVisible();
  await page.locator('button[data-route-id="ruta-9"]').click();
  const world = page.locator('[data-urban-world]');
  const root = page.locator('[data-geographic-root]');
  await expect(world).toHaveAttribute('data-route-id', 'ruta-9', { timeout: 30_000 });
  await page.locator('[data-start-session]').click();
  await expect(page.locator('[data-session-status]')).toHaveText('Conduciendo');

  await page.keyboard.down('w');
  await page.keyboard.down('a');
  const recoveryPanel = page.locator('[data-recovery-panel]');
  await expect(recoveryPanel).toBeVisible({ timeout: 35_000 });
  await page.keyboard.up('a');
  await page.keyboard.up('w');
  await expect(root).toHaveAttribute('data-geographic-arrival', 'partial');
  await page.screenshot({ path: `${output}/ruta9-vehiculo-atascado-asistencia.png`, fullPage: true });

  const before = await world.evaluate((element) => ({ x: Number(element.dataset.vehicleX), z: Number(element.dataset.vehicleZ) }));
  await page.getByRole('button', { name: 'Recuperar vehículo en la ruta' }).click();
  await expect(root).toHaveAttribute('data-last-education-event', 'vehicle-recovered');
  await expect(root).toHaveAttribute('data-recovery-available', 'false');
  await expect(recoveryPanel).toBeHidden();
  await expect(world).toHaveAttribute('data-collision', 'false');
  await expect(root).toHaveAttribute('data-geographic-arrival', 'partial');
  await expect(page.locator('[data-speed]')).toHaveText('0');
  const after = await world.evaluate((element) => ({ x: Number(element.dataset.vehicleX), z: Number(element.dataset.vehicleZ) }));
  expect(Math.hypot(after.x - before.x, after.z - before.z)).toBeGreaterThan(0.05);
  await expect(page.locator('[data-instructor]')).toContainText('regresaste a un punto seguro');
  await page.screenshot({ path: `${output}/ruta9-vehiculo-recuperado.png`, fullPage: true });
});
