import { mkdir } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

const output = `artifacts/playwright/phase_b_4/education-${Date.now()}`;

test('synthetic PARE exercise observes a real stop, detects omission and shows educational result', async ({ page }) => {
  test.setTimeout(90_000);
  await page.route('**/api/health', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"ok"}' }));
  await mkdir(output, { recursive: true });
  await page.setViewportSize({ width: 1365, height: 860 });
  await page.goto('/');
  await page.locator('.menu-actions button[data-screen="urbanPractice"]').click();
  await expect(page.getByText(/PARE de entrenamiento simulado/)).toBeVisible();
  await expect(page.locator('[data-speed-limit]')).toContainText('Desconocido');
  await expect(page.locator('[data-driver-score]')).toHaveText('100');
  await page.screenshot({ path: `${output}/pare-simulado-y-hud.png`, fullPage: true });

  const world = page.locator('[data-urban-root]');
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await page.keyboard.down('w');
  await expect.poll(async () => Number(await world.getAttribute('data-vehicle-z')), { timeout: 45_000 }).toBeLessThan(8.5);
  await page.keyboard.up('w');
  await page.keyboard.down('Space');
  await expect.poll(async () => Number(await page.locator('[data-speed]').textContent()), { timeout: 25_000 }).toBe(0);
  await page.keyboard.up('Space');
  // If the initial stop lands outside the marked box, creep in small driven
  // steps and hold the brake until the detector confirms its stop duration.
  for (let pulse = 0; pulse < 20
      && await world.getAttribute('data-last-education-event') !== 'stop-sign-stopped'
      && Number(await world.getAttribute('data-vehicle-z')) > -9; pulse += 1) {
    await page.keyboard.down('w'); await page.waitForTimeout(500); await page.keyboard.up('w');
    await page.keyboard.down('Space');
    await expect.poll(async () => Number(await page.locator('[data-speed]').textContent()), { timeout: 8_000 }).toBe(0);
    await page.waitForTimeout(750); await page.keyboard.up('Space');
  }
  await expect(world).toHaveAttribute('data-last-education-event', 'stop-sign-stopped', { timeout: 10000 });
  await page.screenshot({ path: `${output}/detencion-correcta-antes-de-linea.png`, fullPage: true });
  await page.keyboard.down('w');
  await expect.poll(async () => Number(await world.getAttribute('data-vehicle-z')), { timeout: 5000 }).toBeLessThan(-10.2);
  await page.keyboard.up('w');
  await expect(world).toHaveAttribute('data-last-education-event', 'stop-sign-completed');

  await page.getByRole('button', { name: 'Reiniciar' }).click();
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await page.keyboard.down('w');
  await expect.poll(async () => Number(await world.getAttribute('data-vehicle-z')), { timeout: 25_000 }).toBeLessThan(-10.2);
  await page.keyboard.up('w');
  await expect(world).toHaveAttribute('data-last-education-event', 'stop-sign-omitted', { timeout: 10000 });
  await expect(page.locator('[data-driver-score]')).toHaveText('92');
  await page.screenshot({ path: `${output}/omision-de-pare.png`, fullPage: true });
  await page.getByRole('button', { name: 'Finalizar' }).click();
  await expect(page.locator('[data-evaluation-summary]')).toBeVisible();
  await expect(page.locator('[data-evaluation-result]')).toContainText('92/100');
  await page.screenshot({ path: `${output}/evaluacion-final.png`, fullPage: true });
});
