import { mkdir, writeFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

const output = `artifacts/playwright/phase_b_4_5b/run-${Date.now()}`;

test('geographic performance diagnostics sample an active driving session only when enabled', async ({ page }) => {
  test.setTimeout(120_000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await mkdir(output, { recursive: true });
  await page.route('**/api/health', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"ok"}' }));
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  await page.locator('.menu-mode[data-screen="practicalExam"]').click();
  await page.locator('button[data-route-id="ruta-9"]').click();
  const world = page.locator('[data-urban-world]');
  await expect(world).toHaveAttribute('data-route-id', 'ruta-9', { timeout: 30_000 });
  const toggle = page.locator('[data-performance-diagnostics]');
  const panel = page.locator('[data-performance-panel]');
  await expect(toggle).not.toBeChecked();
  await expect(panel).toBeHidden();
  await toggle.check();
  await expect(panel).toBeVisible();
  await page.locator('[data-start-session]').click();
  await expect(page.locator('[data-session-status]')).toHaveText('Conduciendo');
  await page.keyboard.down('w');
  await expect.poll(async () => Number(await page.locator('[data-speed]').textContent()), { timeout: 8_000 }).toBeGreaterThan(0);
  await expect(panel).toHaveAttribute('data-sampling', 'active', { timeout: 8_000 });
  await expect.poll(async () => Number(await panel.locator('[data-performance-fpsaverage]').textContent()), { timeout: 8_000 }).toBeGreaterThan(0);
  await expect.poll(async () => Number(await panel.locator('[data-performance-drawcalls]').textContent()), { timeout: 8_000 }).toBeGreaterThan(0);
  await expect.poll(async () => Number(await panel.locator('[data-performance-triangles]').textContent()), { timeout: 8_000 }).toBeGreaterThan(0);
  await expect(panel.locator('[data-performance-profile]')).toHaveText(/Bajo|Medio|Alto/);
  await expect(panel.locator('[data-performance-renderer]')).not.toHaveText('[object Object]');
  await page.keyboard.up('w');
  await page.waitForTimeout(450);
  const measurements = await panel.evaluate((element) => Object.fromEntries(
    [...element.querySelectorAll('[data-performance-fpsaverage], [data-performance-fpslow], [data-performance-frametimems], [data-performance-drawcalls], [data-performance-triangles], [data-performance-traffic], [data-performance-pedestrians], [data-performance-profile], [data-performance-renderer]')].map((node) => [node.getAttributeNames().find((name) => name.startsWith('data-performance-')), node.textContent])
  ));
  await writeFile(`${output}/mediciones.json`, JSON.stringify({ renderer: 'Chromium headless / SwiftShader', measurements }, null, 2));
  const renderState = await world.evaluate((host) => {
    const overview = host.captureGeoOverview?.();
    const diagnostics = host.getRenderDiagnostics?.();
    return { overview, diagnostics };
  });
  await writeFile(`${output}/estado-render.json`, JSON.stringify(renderState, null, 2));
  expect(renderState.diagnostics.contextLost).toBe(false);
  expect(renderState.diagnostics.canvas.cssWidth).toBeGreaterThan(100);
  expect(renderState.diagnostics.canvas.cssHeight).toBeGreaterThan(100);
  expect(renderState.diagnostics.render.calls).toBeGreaterThan(0);
  expect(renderState.diagnostics.render.triangles).toBeGreaterThan(0);
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await page.screenshot({ path: `${output}/diagnostico-viewport.png` });
  await page.screenshot({ path: `${output}/diagnostico-activo.png`, fullPage: true });
  const { pngDataUrl, ...readback } = await world.evaluate((host) => host.captureRenderFrameForEvidence?.());
  expect(readback.readbackColors).toBeGreaterThan(1);
  expect(pngDataUrl).toMatch(/^data:image\/png;base64,/);
  await writeFile(`${output}/lectura-framebuffer.json`, JSON.stringify(readback, null, 2));
  await writeFile(`${output}/escena-ruta9-framebuffer.png`, Buffer.from(pngDataUrl.split(',')[1], 'base64'));
  expect(errors).toEqual([]);
  const downloadPromise = page.waitForEvent('download');
  await page.locator('[data-performance-download]').click();
  expect((await downloadPromise).suggestedFilename()).toMatch(/^neon-rush-performance-ruta-9-.*\.json$/);
  await page.locator('[data-session-command="pause"]').click();
  await expect(panel).toHaveAttribute('data-sampling', 'paused');
  await toggle.uncheck();
  await expect(panel).toBeHidden();
});
