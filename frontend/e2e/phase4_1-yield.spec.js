import { mkdir } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
import { advanceSimulationUntil } from './helpers/fixed-simulation.js';

const output = `artifacts/playwright/phase_b_4_1/${Date.now()}`;

test('CEDA simulado observa un vehículo visible, espera y cruza con teclado', async ({ page }) => {
  test.setTimeout(90_000);
  await page.route('**/api/health', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"ok"}' }));
  await mkdir(output, { recursive: true });
  await page.setViewportSize({ width: 1365, height: 860 });
  await page.goto('/?testSimulation=fixed');
  await page.locator('.menu-actions button[data-screen="urbanPractice"]').click();
  await page.getByLabel('Escenario educativo').selectOption('conflict');
  await expect(page.getByText(/CEDA de entrenamiento simulado/)).toBeVisible();
  await page.screenshot({ path: `${output}/ceda-y-vehiculo-visible-antes-de-iniciar.png`, fullPage: true });

  const world = page.locator('[data-urban-root]');
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await page.keyboard.down('w');
  await advanceSimulationUntil(page, 'Number(root.dataset.vehicleZ) < 28', 8_000);
  await page.keyboard.up('w');
  await page.screenshot({ path: `${output}/senalizacion-en-aproximacion.png`, fullPage: true });
  await page.keyboard.down('Space');
  await advanceSimulationUntil(page, 'Math.abs(Number(root.dataset.vehicleSpeedMps ?? 0)) < 0.06', 8_000);
  await page.keyboard.up('Space');
  await advanceSimulationUntil(page, "root.dataset.lastEducationEvent === 'yield-waiting'", 10_000);
  await expect(world).toHaveAttribute('data-last-education-event', 'yield-waiting', { timeout: 5000 });
  await page.screenshot({ path: `${output}/ceda-espera-ante-conflicto.png`, fullPage: true });
  await advanceSimulationUntil(page, 'Number(root.dataset.trainingTrafficX) > 7', 15_000);
  await page.keyboard.down('w');
  await advanceSimulationUntil(page, 'Number(root.dataset.vehicleZ) < 7.8', 8_000);
  await page.keyboard.up('w');
  await expect(world).toHaveAttribute('data-last-education-event', 'yield-completed', { timeout: 5000 });
  await expect(page.locator('[data-driver-score]')).toHaveText('100');
  await page.screenshot({ path: `${output}/ceda-cruce-despues-de-espera.png`, fullPage: true });
  await page.getByRole('button', { name: 'Finalizar' }).click();
  await expect(page.locator('[data-evaluation-summary]')).toBeVisible();
  await page.screenshot({ path: `${output}/evaluacion-ceda.png`, fullPage: true });
  await page.getByRole('button', { name: 'Reiniciar' }).click();
  await expect(world).toHaveAttribute('data-training-traffic-x', '-10.00');
  await expect(page.locator('[data-speed]')).toHaveText('0');
  await page.screenshot({ path: `${output}/reinicio-restaura-vehiculo-de-practica.png`, fullPage: true });
});
