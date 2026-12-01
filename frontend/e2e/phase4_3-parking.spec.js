import { mkdir } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
import { advanceSimulationSteps, advanceSimulationUntil, brakeToStationary } from './helpers/fixed-simulation.js';

const output = `artifacts/playwright/phase_b_4_3/revalidation-${Date.now()}`;

async function openParking(page) {
  await page.route('**/api/health', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"ok"}' }));
  await page.setViewportSize({ width: 1365, height: 860 });
  await page.goto('/?testSimulation=fixed');
  await page.locator('.menu-actions button[data-screen="urbanPractice"]').click();
  await page.getByLabel('Escenario educativo').selectOption('parking');
  return page.locator('[data-urban-root]');
}

test('battery parking is driven, evaluated against the full stall, and restartable', async ({ page }) => {
  test.setTimeout(120_000);
  await mkdir(output, { recursive: true });
  const root = await openParking(page);
  await expect(page.locator('[data-parking-readout]')).toBeVisible();
  await expect(page.locator('.edu-world-label')).toContainText('Práctica de conducción');
  await page.screenshot({ path: `${output}/01-plaza-inicial.png`, fullPage: true });

  // A real failed attempt at the initial position confirms that the session
  // evaluates the driver's position rather than a scripted parking animation.
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await page.getByRole('button', { name: 'Finalizar', exact: true }).click();
  await expect(page.locator('[data-evaluation-summary]')).toBeVisible();
  await expect(page.locator('[data-driver-score]')).toHaveText('95');
  await page.screenshot({ path: `${output}/02-evaluacion-posicion-incorrecta.png`, fullPage: true });

  await page.getByRole('button', { name: 'Reiniciar' }).click();
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await page.keyboard.down('w');
  await advanceSimulationUntil(page, 'Number(root.dataset.vehicleZ) < 12', 12_000);
  await page.keyboard.up('w');
  await brakeToStationary(page);
  await page.screenshot({ path: `${output}/03-aproximacion.png`, fullPage: true });

  // Reverse is selected only while stopped, used briefly in the approach area,
  // then the player changes back to D before executing the turn into the bay.
  await page.keyboard.press('r');
  await expect(page.locator('[data-gear]')).toHaveText('R');
  await page.keyboard.down('w'); await advanceSimulationSteps(page, 39); await page.keyboard.up('w');
  await brakeToStationary(page);
  await expect(root).toHaveAttribute('data-last-education-event', 'parking-reverse-used');
  await page.screenshot({ path: `${output}/04-marcha-atras.png`, fullPage: true });
  await page.keyboard.press('f');
  await expect(page.locator('[data-gear]')).toHaveText('D');

  // Move down the aisle using short control pulses and a deterministic physics
  // clock. The exercise still responds only to real keyboard input.
  for (let pulse = 0; pulse < 36 && Number(await root.getAttribute('data-vehicle-z')) > -1.5; pulse += 1) {
    await page.keyboard.down('w'); await advanceSimulationSteps(page, 12); await page.keyboard.up('w');
    await advanceSimulationSteps(page, 19);
  }
  await brakeToStationary(page);

  // Turn toward the aisle using the normal bicycle-model controls in short
  // throttle pulses. Simulation steps are driven while these controls are held.
  await page.keyboard.down('d');
  for (let pulse = 0; pulse < 36; pulse += 1) {
    await page.keyboard.down('w'); await advanceSimulationSteps(page, 17); await page.keyboard.up('w');
    if (Number(await root.getAttribute('data-vehicle-heading')) > 1.5) break;
    await advanceSimulationSteps(page, 18);
  }
  await page.keyboard.up('d');
  await page.screenshot({ path: `${output}/05-maniobra-y-obstaculos.png`, fullPage: true });

  // Continue east in short real input pulses; brake as the whole vehicle
  // approaches the center of the marked training space.
  for (let pulse = 0; pulse < 32 && Number(await root.getAttribute('data-vehicle-x')) < 9.1; pulse += 1) {
    await page.keyboard.down('w'); await advanceSimulationSteps(page, 17); await page.keyboard.up('w');
    await advanceSimulationSteps(page, 19);
  }
  await brakeToStationary(page);
  const x = Number(await root.getAttribute('data-vehicle-x'));
  const z = Number(await root.getAttribute('data-vehicle-z'));
  console.info('Battery parking approach after real controls:', { x, z, heading: await root.getAttribute('data-vehicle-heading') });
  if (x < 8.7 || x > 11.3 || z < -8.1 || z > -5.9) {
    throw new Error(`Normal driving controls did not place the car inside bay tolerance: x=${x.toFixed(2)}, z=${z.toFixed(2)}`);
  }
  await page.getByRole('button', { name: 'Freno estacionamiento · P' }).click();
  await advanceSimulationUntil(page, "root.dataset.parkingStatus === 'completed'", 5_000);
  await expect(page.locator('[data-parking-brake]')).toHaveText('Activado');
  await page.screenshot({ path: `${output}/06-posicion-correcta.png`, fullPage: true });
  await page.getByRole('button', { name: 'Finalizar', exact: true }).click();
  await expect(page.locator('[data-evaluation-summary]')).toBeVisible();
  await expect(root).toHaveAttribute('data-parking-status', 'completed');
  await expect(root).toHaveAttribute('data-evaluation-score', '100');
  await page.screenshot({ path: `${output}/07-evaluacion-completada.png`, fullPage: true });

  await page.getByRole('button', { name: 'Reiniciar' }).click();
  await expect(page.locator('[data-session-status]')).toHaveText('Preparación');
  await expect.poll(async () => Number(await root.getAttribute('data-vehicle-x'))).toBe(0);
  await expect(root).toHaveAttribute('data-vehicle-z', '30.000');
  await expect(page.locator('[data-parking-status]')).toContainText('Acércate');
});
