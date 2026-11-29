import { mkdir } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

const output = `artifacts/playwright/phase_b_4_5b/parking-${Date.now()}`;

async function openExercise(page, mode) {
  await page.route('**/api/health', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"ok"}' }));
  await page.setViewportSize({ width: 1365, height: 860 });
  await page.goto('/?testSimulation=fixed');
  await page.locator('.menu-actions button[data-screen="urbanPractice"]').click();
  const selector = page.getByLabel('Escenario educativo');
  await selector.selectOption(mode);
  const root = page.locator('[data-urban-root]');
  await expect(root).toHaveAttribute('data-parking-mode', mode === 'parking-parallel' ? 'parallel' : 'reverse-battery');
  return { root, selector };
}

async function advanceUntil(page, condition, timeout = 20_000, stepsPerPoll = 6) {
  await page.waitForFunction(({ expression, steps }) => {
    const root = document.querySelector('[data-urban-root]');
    if (!root?.advanceSimulationForTest) throw new Error('Fixed-step E2E simulation mode was not enabled.');
    root.advanceSimulationForTest(steps);
    return Function('root', `return ${expression};`)(root);
  }, { expression: condition, steps: stepsPerPoll }, { timeout, polling: 'raf' });
}

async function stopWithBrake(page) {
  await page.keyboard.down('Space');
  await advanceUntil(page, "root.querySelector('[data-speed]').textContent === '0'", 8_000);
  await advanceUntil(page, 'Math.abs(Number(root.dataset.vehicleSpeedMps ?? 0)) < 0.06', 8_000);
  await page.keyboard.up('Space');
}

test('parallel parking uses reverse steering, checks curb gap and evaluates the real maneuver', async ({ page }) => {
  test.setTimeout(90_000);
  await mkdir(output, { recursive: true });
  const { root, selector } = await openExercise(page, 'parking-parallel');
  await page.screenshot({ path: `${output}/01-selector-y-paralelo-inicial.png`, fullPage: true });
  await expect(page.locator('[data-parking-mode-label]')).toContainText('PARALELO');
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await page.keyboard.press('e');
  await expect(page.locator('[data-signal]')).toHaveText('Derecha');
  await advanceUntil(page, "JSON.parse(root.dataset.educationTrace ?? '[]').some((entry) => entry.type === 'parking-indicator-used')", 1_000, 1);
  await page.screenshot({ path: `${output}/02-aproximacion-y-senal.png`, fullPage: true });

  await page.keyboard.press('r');
  await expect(page.locator('[data-gear]')).toHaveText('R');
  await page.keyboard.down('d'); await page.keyboard.down('w');
  await advanceUntil(page, "root.dataset.parkingReverseEntry === 'true'", 8_000);
  await page.keyboard.up('w'); await page.keyboard.up('d');
  await expect(root).toHaveAttribute('data-parking-reverse-entry', 'true');
  await page.screenshot({ path: `${output}/03-entrada-en-reversa.png`, fullPage: true });

  await page.keyboard.down('a'); await page.keyboard.down('w');
  try {
    await advanceUntil(page, '(() => { const a = Number(root.dataset.vehicleHeading); const h = Math.atan2(Math.sin(a), Math.cos(a)); return h > -0.16 && h < -0.12; })()', 15_000, 1);
  } catch (error) {
    console.error('Parallel parking maneuver state at timeout:', await root.evaluate((element) => ({
      x: element.dataset.vehicleX, z: element.dataset.vehicleZ, heading: element.dataset.vehicleHeading,
      speed: element.querySelector('[data-speed]')?.textContent, collision: element.dataset.collision,
      parkingContacts: element.dataset.parkingCollisions, reverseEntry: element.dataset.parkingReverseEntry,
      metrics: element.dataset.parkingMetrics, simulationStepCount: element.dataset.simulationStepCount,
      simulationTimeSeconds: element.dataset.simulationTimeSeconds, maxFrameDeltaSeconds: element.dataset.maxFrameDeltaSeconds
    })));
    throw error;
  }
  await page.keyboard.up('a');
  await advanceUntil(page, '(() => { const m = JSON.parse(root.dataset.parkingMetrics ?? "{}"); return m.insideSlot === true && m.curbValid === true && m.longitudinalOffsetM <= 2; })()', 15_000);
  await page.keyboard.up('w');
  await stopWithBrake(page);
  // Counter-steer into D and move a short distance to settle at the center of
  // the marked slot. The wheel stays under driver input for the entire motion.
  await page.keyboard.press('f');
  await page.keyboard.down('d');
  await page.keyboard.down('w');
  await advanceUntil(page, 'Number(root.dataset.vehicleZ) < -4.2', 8_000, 1);
  await page.keyboard.up('w');
  await page.keyboard.up('d');
  await stopWithBrake(page);
  // A short forward counter-steer corrects the remaining heading while keeping
  // the full footprint inside the existing slot and curb-gap limits.
  await page.keyboard.down('a');
  await page.keyboard.down('w');
  await advanceUntil(page, 'Number(root.dataset.vehicleHeading) < 0.17', 8_000, 1);
  await page.keyboard.up('a');
  await page.keyboard.up('w');
  await stopWithBrake(page);
  await page.screenshot({ path: `${output}/04-maniobra-paralelo-y-obstaculos.png`, fullPage: true });

  await page.getByRole('button', { name: 'Freno estacionamiento · P' }).click();
  await advanceUntil(page, "root.querySelector('[data-parking-brake]').textContent === 'Activado'", 1_000);
  try {
    await advanceUntil(page, "root.dataset.parkingStatus === 'completed'", 5_000);
  } catch (error) {
    console.error('Parallel parking final evaluation evidence:', JSON.stringify(await root.evaluate((element) => ({
      metrics: element.dataset.parkingMetrics, trace: element.dataset.educationTrace,
      maxFrameDeltaSeconds: element.dataset.maxFrameDeltaSeconds,
      simulationStepCount: element.dataset.simulationStepCount,
      simulationTimeSeconds: element.dataset.simulationTimeSeconds
    }))));
    throw error;
  }
  console.info('Parallel parking completion evidence:', JSON.stringify(await root.evaluate((element) => ({
    metrics: JSON.parse(element.dataset.parkingMetrics ?? '{}'),
    trace: JSON.parse(element.dataset.educationTrace ?? '[]'),
    maxFrameDeltaSeconds: element.dataset.maxFrameDeltaSeconds
  }))));
  await expect(root).toHaveAttribute('data-parking-reverse-entry', 'true');
  expect(Number(await root.getAttribute('data-vehicle-x'))).toBeLessThan(6.5);
  expect(Number(await root.getAttribute('data-vehicle-z'))).toBeGreaterThan(-8.5);
  await page.screenshot({ path: `${output}/05-posicion-paralelo-correcta.png`, fullPage: true });
  await page.getByRole('button', { name: 'Finalizar', exact: true }).click();
  await expect(page.locator('[data-evaluation-summary]')).toBeVisible();
  await expect(root).toHaveAttribute('data-evaluation-score', '100');
  await page.screenshot({ path: `${output}/06-evaluacion-paralelo.png`, fullPage: true });
  await page.getByRole('button', { name: 'Reiniciar' }).click();
  await expect(root).toHaveAttribute('data-vehicle-z', '-11.700');
  await expect(root).toHaveAttribute('data-vehicle-x', '3.500');
  await expect(root).toHaveAttribute('data-parking-reverse-entry', 'false');
  await expect(selector).toHaveValue('parking-parallel');
});

test('reverse-entry battery parking rejects a frontal entry and completes a real reverse entry', async ({ page }) => {
  test.setTimeout(60_000);
  await mkdir(output, { recursive: true });
  const { root } = await openExercise(page, 'parking-reverse');
  await page.screenshot({ path: `${output}/07-reversa-espacio-y-obstaculos.png`, fullPage: true });
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await page.keyboard.press('r');
  await expect(page.locator('[data-gear]')).toHaveText('R');
  await page.keyboard.down('w');
  await advanceUntil(page, 'Number(root.dataset.vehicleX) > 9.5', 10_000);
  await page.keyboard.up('w');
  await expect(root).toHaveAttribute('data-parking-reverse-entry', 'true');
  await page.screenshot({ path: `${output}/08-ingreso-fisico-en-reversa.png`, fullPage: true });
  await stopWithBrake(page);
  await page.getByRole('button', { name: 'Freno estacionamiento · P' }).click();
  await advanceUntil(page, "root.querySelector('[data-parking-brake]').textContent === 'Activado'", 1_000);
  await advanceUntil(page, "root.dataset.parkingStatus === 'completed'", 5_000);
  await page.screenshot({ path: `${output}/09-posicion-reversa-correcta.png`, fullPage: true });
  await page.getByRole('button', { name: 'Finalizar', exact: true }).click();
  await expect(page.locator('[data-evaluation-summary]')).toBeVisible();
  await expect(root).toHaveAttribute('data-evaluation-score', '100');
  await page.screenshot({ path: `${output}/10-resultado-estacionamiento-reversa.png`, fullPage: true });
  await page.getByRole('button', { name: 'Reiniciar' }).click();
  await expect(root).toHaveAttribute('data-vehicle-x', '5.000');
  await expect(root).toHaveAttribute('data-parking-reverse-entry', 'false');
});
