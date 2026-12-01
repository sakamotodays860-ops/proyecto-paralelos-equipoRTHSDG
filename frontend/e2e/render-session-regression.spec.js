import { mkdir, writeFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

const output = `artifacts/playwright/render-session-transition-${Date.now()}`;

const routes = [
  { id: 'mercado-petrolero', name: 'Mercado Barrio Petrolero' },
  { id: 'ruta-9', name: 'Ruta 9 y Rotonda Los Libertadores' },
  { id: 'centro-yacuiba', name: 'Centro de Yacuiba' }
];

// The test performs real WebGL framebuffer readbacks and full-page captures
// across three routes; keep it aligned with the longer geography E2E budget.
test.setTimeout(420_000);

async function captureFramebuffer(world, routeId, state) {
  const evidence = await world.evaluate((element) => ({
    diagnostics: element.getRenderDiagnostics?.(),
    frame: element.captureRenderFrameForEvidence?.()
  }));
  expect(evidence.diagnostics?.contextLost).toBe(false);
  expect(evidence.diagnostics?.canvas.cssWidth).toBeGreaterThan(0);
  expect(evidence.diagnostics?.canvas.cssHeight).toBeGreaterThan(0);
  expect(evidence.diagnostics?.render.triangles).toBeGreaterThan(0);
  expect(evidence.diagnostics?.framebuffer.distinctSampledColors).toBeGreaterThan(3);
  expect(evidence.frame?.readbackColors).toBeGreaterThan(3);
  await mkdir(`${output}/${routeId}`, { recursive: true });
  await writeFile(`${output}/${routeId}/${state}-framebuffer.png`,
    Buffer.from(evidence.frame.pngDataUrl.split(',')[1], 'base64'));
  await writeFile(`${output}/${routeId}/${state}-framebuffer.json`, JSON.stringify({
    source: evidence.frame.source,
    diagnostics: evidence.diagnostics
  }, null, 2));
}

test('geographic renderer stays attached and draws through the session transition on all routes', async ({ page }) => {
  await page.route('**/api/health', (route) => route.fulfill({ status: 200,
    contentType: 'application/json', body: '{"status":"ok"}' }));
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  await page.locator('.menu-mode[data-screen="practicalExam"]').click();

  for (const route of routes) {
    await mkdir(`${output}/${route.id}`, { recursive: true });
    await page.locator(`button[data-route-id="${route.id}"]`).click();
    const world = page.locator('[data-urban-world]');
    const canvas = page.locator('[data-geo-canvas]');
    await expect(world).toHaveAttribute('data-route-id', route.id, { timeout: 30_000 });
    await expect(canvas).toBeVisible();
    await page.screenshot({ path: `${output}/${route.id}/antes-iniciar-sesion.png` });
    await captureFramebuffer(world, route.id, 'antes-iniciar');

    await page.locator('[data-start-session]').evaluate((button) => button.click());
    await expect(page.locator('[data-session-status]')).toHaveText('Conduciendo');
    await expect(canvas).toBeAttached();
    await page.screenshot({ path: `${output}/${route.id}/despues-iniciar-sesion.png` });
    await captureFramebuffer(world, route.id, 'despues-iniciar');
    await page.keyboard.down('w');
    await expect.poll(async () => Number(await page.locator('[data-speed]').textContent())).toBeGreaterThan(0);
    await page.keyboard.up('w');

    await page.getByRole('button', { name: 'Pausar' }).click();
    await expect(page.locator('[data-session-status]')).toHaveText('En pausa');
    await expect(canvas).toBeAttached();
    await captureFramebuffer(world, route.id, 'pausa');
    await page.getByRole('button', { name: 'Reanudar' }).click();
    await expect(page.locator('[data-session-status]')).toHaveText('Conduciendo');
    await expect(canvas).toBeAttached();
    await page.keyboard.press('c');
    await expect(world).toHaveAttribute('data-camera', 'first-person');
    await expect(canvas).toBeAttached();
    await page.keyboard.press('c');
    await expect(world).toHaveAttribute('data-camera', 'third-person');
    await expect(canvas).toBeAttached();

    if (route.id !== 'centro-yacuiba') {
      await page.locator('[data-session-command="abandon"]').click();
      await expect(page.locator('[data-session-status]')).toHaveText('Abandonada');
      await page.locator('.edu-drive__header button[data-session-command="exit"]').click();
      await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'welcome');
      await page.locator('.menu-mode[data-screen="practicalExam"]').click();
    }
  }
});
