import { mkdir } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

const run = `artifacts/playwright/phase_b_4_5/run-${Date.now()}`;
const routes = [
  { id: 'ruta-9', folder: 'ruta9' },
  { id: 'mercado-petrolero', folder: 'mercado-petrolero' },
  { id: 'centro-yacuiba', folder: 'centro-yacuiba' }
];

test.setTimeout(300_000);

async function openRoutes(page) {
  await page.route('**/api/health', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"ok"}' }));
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  await page.locator('.menu-mode[data-screen="practicalExam"]').click();
  await expect(page.getByRole('heading', { name: 'Examen práctico' })).toBeVisible();
}

test('educational aids, unknown legal limits and partial summaries work across all geographic routes', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await mkdir(run, { recursive: true });
  await openRoutes(page);

  for (const route of routes) {
    await mkdir(`${run}/${route.folder}`, { recursive: true });
    await page.locator(`button[data-route-id="${route.id}"]`).click();
    const root = page.locator('[data-geographic-root]');
    const world = page.locator('[data-urban-world]');
    await expect(world).toHaveAttribute('data-route-id', route.id, { timeout: 30_000 });
    await expect(page.locator('[data-educational-aids]')).toBeChecked();
    await expect(root).toHaveAttribute('data-educational-aids-active', 'true');
    await expect(page.locator('[data-speed-limit]')).toContainText('Desconocido');
    await expect(world).toHaveAttribute('data-simulated-traffic-signal-source', 'simulated-educational');
    await expect(world).toHaveAttribute('data-simulated-traffic-signal-count', '1');
    await page.screenshot({ path: `${run}/${route.folder}/ayudas-educativas.png`, fullPage: true });

    await page.locator('[data-educational-aids]').uncheck();
    await expect(root).toHaveAttribute('data-educational-aids-active', 'false');
    await expect(page.locator('[data-instructor]')).toContainText('desactivadas');
    await page.locator('[data-educational-aids]').check();
    await expect(root).toHaveAttribute('data-educational-aids-active', 'true');

    await page.locator('[data-start-session]').click();
    await expect(page.locator('[data-session-status]')).toHaveText('Conduciendo');
    await page.keyboard.down('w');
    await expect.poll(async () => Number(await page.locator('[data-speed]').textContent()), { timeout: 8_000 }).toBeGreaterThan(0);
    await expect.poll(async () => Number(await root.getAttribute('data-geographic-distance-m')), { timeout: 8_000 }).toBeGreaterThan(0.5);
    await page.keyboard.up('w');
    await expect(root).toHaveAttribute('data-geographic-distance-m', /[1-9]/);

    if (route.id === 'ruta-9') {
      await page.locator('[data-session-command="restart"]').click();
      await expect(page.locator('[data-session-status]')).toHaveText('Preparación');
      await expect(root).toHaveAttribute('data-geographic-distance-m', '0');
      await expect(root).toHaveAttribute('data-geographic-arrival', 'partial');
      await page.locator('[data-start-session]').click();
      await page.keyboard.down('w');
      await expect.poll(async () => Number(await root.getAttribute('data-geographic-distance-m')), { timeout: 8_000 }).toBeGreaterThan(0.5);
      await page.keyboard.up('w');
    }

    await page.locator('[data-session-command="finish"]').last().click();
    const summary = page.locator('[data-geographic-session-summary]');
    await expect(summary).toBeVisible();
    await expect(summary).toHaveAttribute('data-arrival-status', 'partial');
    await expect(summary).toHaveAttribute('data-route-id', route.id);
    await expect(summary).toContainText('no son infracciones');
    await expect(summary).toContainText('destino no alcanzado');
    await expect(root).toHaveAttribute('data-geographic-arrival', 'partial');
    await page.screenshot({ path: `${run}/${route.folder}/resumen-parcial.png`, fullPage: true });
    if (route.id === 'ruta-9') {
      await page.locator('[data-session-command="restart"]').click();
      await expect(summary).toBeHidden();
      await expect(root).toHaveAttribute('data-geographic-observation-count', '0');
    }
    await page.locator('.edu-drive__header button[data-session-command="exit"]').click();
    await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'welcome');
    if (route !== routes.at(-1)) await page.locator('.menu-mode[data-screen="practicalExam"]').click();
  }
  expect(errors).toEqual([]);
});

test('simulated signal warning is recorded with scenario location as an educational observation', async ({ page }) => {
  await mkdir(`${run}/semaforo`, { recursive: true });
  await openRoutes(page);
  await page.locator('button[data-route-id="mercado-petrolero"]').click();
  const root = page.locator('[data-geographic-root]');
  const warning = page.locator('[data-player-traffic-signal]');
  await expect(page.locator('[data-urban-world]')).toHaveAttribute('data-route-id', 'mercado-petrolero', { timeout: 30_000 });
  await page.locator('[data-start-session]').click();
  await page.keyboard.down('w');
  await expect(root).toHaveAttribute('data-geographic-last-observation', 'traffic-signal-state-observed', { timeout: 180_000 });
  await expect(warning).toBeVisible();
  await expect(warning).toContainText('Semáforo simulado');
  await expect(root).toHaveAttribute('data-geographic-observation-count', /[1-9]/);
  await expect(root).toHaveAttribute('data-geographic-last-observation', 'traffic-signal-state-observed');
  await page.keyboard.up('w');
  const signalOverview = await page.locator('[data-urban-world]').evaluate((element) => element.captureSignalOverview?.());
  expect(signalOverview?.available).toBe(true);
  await page.screenshot({ path: `${run}/semaforo/advertencia-simulada.png`, fullPage: true });
  await page.locator('[data-urban-world]').evaluate((element) => element.restoreDrivingView?.());
  await page.locator('[data-session-command="finish"]').last().click();
  const summary = page.locator('[data-geographic-session-summary]');
  await expect(summary).toContainText('traffic-signal-state-observed');
  await expect(summary.locator('[data-geographic-event="traffic-signal-state-observed"]')).toContainText('simulated-educational');
  await page.screenshot({ path: `${run}/semaforo/observacion-y-resumen.png`, fullPage: true });
});
