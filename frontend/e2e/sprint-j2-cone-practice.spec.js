import { mkdir } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
import { advanceSimulationSteps } from './helpers/fixed-simulation.js';

const output = `artifacts/playwright/sprint_j_2/run-${Date.now()}`;

test('cone slalom uses real controls, blocks on first contact, retries once and fails on the second', async ({ page }) => {
  test.setTimeout(60_000);
  await mkdir(output, { recursive: true });
  await page.route('**/api/health', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"ok"}' }));
  await page.setViewportSize({ width: 1365, height: 860 });
  await page.goto('/?testSimulation=fixed');
  await page.locator('.menu-actions button[data-screen="urbanPractice"]').click();
  await page.getByLabel('Escenario educativo').selectOption('cone-slalom');
  const root = page.locator('[data-urban-root]');
  await expect(root.locator('[data-cone-hud]')).toContainText('Oportunidades 1/2');
  await page.screenshot({ path: `${output}/01-slalom-listo.png`, fullPage: true });
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  const deliberatelyContactCone = async () => {
    await page.keyboard.down('w'); await page.keyboard.down('a');
    await advanceSimulationSteps(page, 20);
    await page.keyboard.up('a');
    for (let step = 0; step < 20 && !(await root.locator('[data-cone-result]').count()); step += 1) {
      await advanceSimulationSteps(page, 12);
    }
    await page.keyboard.up('w');
    await expect(root.locator('[data-cone-result]')).toBeVisible();
  };
  await deliberatelyContactCone();
  await expect(root.locator('[data-cone-result]')).toContainText('¡HAS TOCADO UN CONO!');
  await expect(root.locator('[data-cone-result]')).toContainText('Tienes una oportunidad más.');
  await expect(root.locator('[data-cone-result]')).toContainText('REINTENTAR PRUEBA');
  await page.screenshot({ path: `${output}/02-primer-contacto.png`, fullPage: true });
  await page.getByRole('button', { name: 'REINTENTAR PRUEBA' }).click();
  await expect(root.locator('[data-cone-hud]')).toContainText('Oportunidades 2/2');
  await expect(root).toHaveAttribute('data-vehicle-z', '42.000');
  await deliberatelyContactCone();
  await expect(root.locator('[data-cone-result]')).toContainText('PRUEBA REPROBADA');
  await expect(root.locator('[data-cone-result]')).toContainText('Has agotado tus dos oportunidades.');
  await expect(root.locator('[data-cone-result]')).toContainText('2/2');
  const lockedPosition = await root.getAttribute('data-vehicle-z');
  await page.keyboard.down('w'); await advanceSimulationSteps(page, 60); await page.keyboard.up('w');
  await expect(root).toHaveAttribute('data-vehicle-z', lockedPosition);
  await page.screenshot({ path: `${output}/03-reprobada.png`, fullPage: true });
  await root.locator('[data-cone-result] button[data-cone-action="school"]').click();
  await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'welcome');
  await expect(page.getByRole('heading', { name: 'Escuela de conducción' })).toHaveCount(0);
});
