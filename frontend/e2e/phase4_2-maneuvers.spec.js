import { mkdir } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

const output = `artifacts/playwright/phase_b_4_5b/left-turn-${Date.now()}`;

async function openPractice(page, mode) {
  await page.route('**/api/health', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"ok"}' }));
  await page.setViewportSize({ width: 1365, height: 860 });
  await page.goto('/?testSimulation=fixed');
  await page.locator('.menu-actions button[data-screen="urbanPractice"]').click();
  await page.getByLabel('Escenario educativo').selectOption(mode);
  return page.locator('[data-urban-root]');
}

async function advanceUntil(page, condition, timeout = 30_000) {
  await page.waitForFunction((expression) => {
    const root = document.querySelector('[data-urban-root]');
    if (!root?.advanceSimulationForTest) throw new Error('Fixed-step E2E simulation mode was not enabled.');
    root.advanceSimulationForTest(6);
    return Function('root', `return ${expression};`)(root);
  }, condition, { timeout, polling: 'raf' });
}

async function waitForConflictToClear(page, root) {
  await page.keyboard.down('w');
  // The actual criterion remains position-based; allow the headless software
  // renderer a little more wall time for the fixed-step vehicle to reach it.
  await advanceUntil(page, 'Number(root.dataset.vehicleZ) < -7');
  await page.keyboard.up('w'); await page.keyboard.down('Space');
  await advanceUntil(page, "root.querySelector('[data-speed]').textContent === '0'", 8_000);
  await page.keyboard.up('Space');
  await advanceUntil(page, "root.dataset.lastEducationEvent === 'yield-waiting'", 5_000);
  await page.screenshot({ path: `${output}/aproximacion-interseccion.png`, fullPage: true });
  await advanceUntil(page, 'Number(root.dataset.trainingTrafficX) > 7', 20_000);
}

async function performLeftTurn(page, root, signal) {
  if (signal) { await page.keyboard.down('q'); await page.keyboard.up('q'); }
  await waitForConflictToClear(page, root);
  await page.keyboard.down('w');
  await advanceUntil(page, 'Number(root.dataset.vehicleZ) < -21', 8_000);
  await page.keyboard.down('a');
  await advanceUntil(page, "root.dataset.lastEducationEvent === 'turn-started'", 6_000);
  await advanceUntil(page, 'Number(root.dataset.vehicleZ) < -24', 6_000);
  await page.keyboard.up('a');
  await advanceUntil(page, "root.dataset.lastManeuverEvent === 'turn-completed'", 8_000);
  await page.keyboard.up('w');
}

test('left turn checks conflict, real indicator, completed path, missing indicator and reset', async ({ page }) => {
  test.setTimeout(150_000); await mkdir(output, { recursive: true });
  const root = await openPractice(page, 'turn-left');
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await page.locator('[data-drive-action="signalLeft"]').click();
  await expect(page.locator('[data-signal]')).toHaveText('Izquierda');
  await page.screenshot({ path: `${output}/direccional-izquierda.png`, fullPage: true });
  await waitForConflictToClear(page, root);
  await page.keyboard.down('w');
  await advanceUntil(page, 'Number(root.dataset.vehicleZ) < -21', 8_000);
  await page.keyboard.down('a');
  await advanceUntil(page, "root.dataset.lastEducationEvent === 'turn-started'", 6_000);
  await advanceUntil(page, 'Number(root.dataset.vehicleZ) < -24', 6_000);
  await page.keyboard.up('a');
  await advanceUntil(page, "root.dataset.lastManeuverEvent === 'turn-completed'", 8_000);
  await page.keyboard.up('w');
  console.info('Left-turn evaluation evidence:', JSON.stringify(await root.evaluate((element) => ({
    x: element.dataset.vehicleX, z: element.dataset.vehicleZ, heading: element.dataset.vehicleHeading,
    signal: element.querySelector('[data-signal]')?.textContent, speed: element.querySelector('[data-speed]')?.textContent,
    simulationStepCount: element.dataset.simulationStepCount, simulationTimeSeconds: element.dataset.simulationTimeSeconds,
    maxFrameDeltaSeconds: element.dataset.maxFrameDeltaSeconds, trace: JSON.parse(element.dataset.educationTrace ?? '[]')
  }))));
  await page.screenshot({ path: `${output}/giro-izquierda-diagnostico.png`, fullPage: true });
  await expect(page.locator('[data-driver-score]')).toHaveText('100');
  await page.screenshot({ path: `${output}/giro-izquierda-correcto.png`, fullPage: true });
  await page.getByRole('button', { name: 'Reiniciar' }).click();
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await performLeftTurn(page, root, false);
  await expect(root).toHaveAttribute('data-last-maneuver-event', 'turn-completed');
  await expect.poll(async () => Number(await page.locator('[data-driver-score]').textContent())).toBeLessThan(100);
  await page.screenshot({ path: `${output}/giro-sin-direccional.png`, fullPage: true });
  await page.getByRole('button', { name: 'Finalizar' }).click();
  await expect(page.locator('[data-evaluation-summary]')).toBeVisible();
  await page.screenshot({ path: `${output}/evaluacion-giro.png`, fullPage: true });
});

test('right turn uses the existing right indicator and trajectory detector', async ({ page }) => {
  test.setTimeout(150_000); await mkdir(output, { recursive: true });
  const root = await openPractice(page, 'turn-right');
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await page.keyboard.down('e'); await page.keyboard.up('e');
  await expect(page.locator('[data-signal]')).toHaveText('Derecha');
  await page.screenshot({ path: `${output}/direccional-derecha.png`, fullPage: true });
  await waitForConflictToClear(page, root);
  await page.keyboard.down('w');
  await advanceUntil(page, 'Number(root.dataset.vehicleZ) < -21', 8_000);
  await page.keyboard.down('d');
  await advanceUntil(page, "root.dataset.lastEducationEvent === 'turn-started'", 6_000);
  await advanceUntil(page, 'Number(root.dataset.vehicleZ) < -24', 6_000);
  await page.keyboard.up('d');
  await advanceUntil(page, "root.dataset.lastManeuverEvent === 'turn-completed'", 8_000);
  await page.keyboard.up('w');
  await expect(page.locator('[data-driver-score]')).toHaveText('100');
  await page.screenshot({ path: `${output}/giro-derecha-correcto.png`, fullPage: true });
});

test('roundabout practice circulates around the island and exits with the configured indicator', async ({ page }) => {
  test.setTimeout(150_000); await mkdir(output, { recursive: true });
  const root = await openPractice(page, 'roundabout');
  await page.screenshot({ path: `${output}/rotonda-sintetica.png`, fullPage: true });
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await page.keyboard.down('w');
  await advanceUntil(page, 'Number(root.dataset.vehicleZ) < -17', 45_000);
  console.info('Roundabout south approach:', JSON.stringify(await root.evaluate((element) => ({ x: element.dataset.vehicleX, z: element.dataset.vehicleZ, heading: element.dataset.vehicleHeading, t: element.dataset.simulationTimeSeconds }))));
  await page.keyboard.down('d');
  await advanceUntil(page, "root.dataset.roundaboutEntry === 'roundabout-entry'", 12_000);
  await advanceUntil(page, 'Number(root.dataset.vehicleZ) < -20.5', 8_000);
  console.info('Roundabout ring entry:', JSON.stringify(await root.evaluate((element) => ({ x: element.dataset.vehicleX, z: element.dataset.vehicleZ, heading: element.dataset.vehicleHeading, t: element.dataset.simulationTimeSeconds }))));
  await page.keyboard.down('e'); await page.keyboard.up('e');
  await advanceUntil(page, 'Number(root.dataset.vehicleX) > 4.5', 8_000);
  console.info('Roundabout exit alignment:', JSON.stringify(await root.evaluate((element) => ({ x: element.dataset.vehicleX, z: element.dataset.vehicleZ, heading: element.dataset.vehicleHeading, t: element.dataset.simulationTimeSeconds }))));
  await page.keyboard.up('d');
  await expect(page.locator('[data-signal]')).toHaveText('Derecha');
  await advanceUntil(page, 'Number(root.dataset.vehicleX) > 10', 8_000);
  try { await advanceUntil(page, "root.dataset.lastManeuverEvent === 'roundabout-exit'", 8_000); }
  catch (error) {
    console.error('Roundabout final state:', JSON.stringify(await root.evaluate((element) => ({ x: element.dataset.vehicleX,
      z: element.dataset.vehicleZ, heading: element.dataset.vehicleHeading, trace: JSON.parse(element.dataset.educationTrace ?? '[]'),
      t: element.dataset.simulationTimeSeconds, maxFrameDeltaSeconds: element.dataset.maxFrameDeltaSeconds }))));
    throw error;
  }
  console.info('Roundabout evaluation evidence:', JSON.stringify(await root.evaluate((element) => ({
    x: element.dataset.vehicleX, z: element.dataset.vehicleZ, heading: element.dataset.vehicleHeading,
    signal: element.querySelector('[data-signal]')?.textContent, simulationStepCount: element.dataset.simulationStepCount,
    simulationTimeSeconds: element.dataset.simulationTimeSeconds, maxFrameDeltaSeconds: element.dataset.maxFrameDeltaSeconds,
    trace: JSON.parse(element.dataset.educationTrace ?? '[]')
  }))));
  await page.keyboard.up('w');
  await expect(page.locator('[data-driver-score]')).toHaveText('100');
  await page.screenshot({ path: `${output}/rotonda-circulacion-y-salida.png`, fullPage: true });
  await page.getByRole('button', { name: 'Finalizar' }).click();
  await expect(page.locator('[data-evaluation-summary]')).toBeVisible();
  await page.screenshot({ path: `${output}/evaluacion-rotonda.png`, fullPage: true });
});
