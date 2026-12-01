import { mkdir } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

const output = `artifacts/playwright/phase_b_6/run-${Date.now()}`;
const routes = [
  { id: 'ruta-9', folder: 'ruta9' },
  { id: 'mercado-petrolero', folder: 'mercado' },
  { id: 'centro-yacuiba', folder: 'centro' }
];

test('B.6 audio unlock, driving controls and sound lifecycle across the three geographic routes', async ({ page }) => {
  test.setTimeout(360_000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.route('**/api/health', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"ok"}' }));
  await page.setViewportSize({ width: 1365, height: 820 });
  await mkdir(output, { recursive: true });
  await page.goto('/');
  await page.getByRole('button', { name: 'Configuración' }).click();
  await expect(page.locator('#menu-engine')).toBeVisible();
  await expect(page.locator('#menu-environment')).toBeVisible();
  await page.screenshot({ path: `${output}/01-menu-configuracion-audio.png`, fullPage: true });
  await page.locator('#menu-engine').evaluate((element) => { element.value = '55'; element.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.getByRole('button', { name: 'Guardar' }).click();
  await page.locator('.menu-mode[data-screen="practicalExam"]').click();
  await expect(page.locator('.edu-route-row')).toHaveCount(3);

  for (const [index, route] of routes.entries()) {
    if (index > 0) {
      await page.locator('.menu-mode[data-screen="practicalExam"]').click();
    }
    await page.locator(`button[data-route-id="${route.id}"]`).click();
    const root = page.locator('[data-geographic-root]');
    const world = page.locator('[data-urban-world]');
    await expect(world).toHaveAttribute('data-route-id', route.id, { timeout: 30_000 });
    await expect(root).toHaveAttribute('data-audio-supported', 'true');
    const audioControls = page.locator('[data-audio-controls]');
    await audioControls.locator('summary').click();
    await page.screenshot({ path: `${output}/${String(index + 2).padStart(2, '0')}-${route.folder}-previo-audio.png`, fullPage: true });
    await page.getByRole('button', { name: 'Iniciar sesión' }).click();
    await expect.poll(() => root.evaluate((element) => element.getAudioDiagnostics?.()?.contextState)).toBe('running');
    await expect.poll(() => root.evaluate((element) => element.getAudioDiagnostics?.()?.ambientProfile)).toBe(route.id);

    await page.keyboard.down('w'); await page.waitForTimeout(650); await page.keyboard.up('w');
    await expect.poll(() => root.evaluate((element) => element.getAudioDiagnostics?.()?.engineActive)).toBe(true);
    await expect.poll(async () => Number(await root.getAttribute('data-audio-engine-frequency'))).toBeGreaterThan(0);

    if (index === 0) {
      await page.keyboard.down('b');
      await expect.poll(() => root.evaluate((element) => element.getAudioDiagnostics?.()?.hornActive)).toBe(true);
      await page.keyboard.up('b');
      await expect.poll(() => root.evaluate((element) => element.getAudioDiagnostics?.()?.hornActive)).toBe(false);

      const ticksBefore = await root.evaluate((element) => element.getAudioDiagnostics?.()?.indicatorTickCount ?? 0);
      await page.keyboard.press('e');
      await expect.poll(() => root.evaluate((element) => element.getAudioDiagnostics?.()?.signal)).toBe('right');
      await expect.poll(() => root.evaluate((element) => element.getAudioDiagnostics?.()?.indicatorTickCount ?? 0), { timeout: 2500 }).toBeGreaterThan(ticksBefore);
      await page.screenshot({ path: `${output}/03-ruta9-direccional-y-motor.png`, fullPage: true });
      await page.keyboard.press('e');
      await expect.poll(() => root.evaluate((element) => element.getAudioDiagnostics?.()?.signal)).toBe('off');

      const engineSlider = audioControls.locator('#drivingEngineVolume');
      const engineVolumeBefore = Number(await engineSlider.inputValue());
      await engineSlider.evaluate((element) => {
        element.value = String(Math.max(0, Number(element.value) - 13));
        element.dispatchEvent(new Event('input', { bubbles: true }));
        element.dispatchEvent(new Event('change', { bubbles: true }));
      });
      await expect(engineSlider).not.toHaveValue(String(engineVolumeBefore));
      await expect.poll(() => root.evaluate((element) => element.getAudioDiagnostics?.()?.settings.engine)).not.toBe(engineVolumeBefore);
      await audioControls.locator('#drivingMuteAudio').check();
      await expect.poll(() => root.evaluate((element) => element.getAudioDiagnostics?.()?.settings.muted)).toBe(true);
      await page.screenshot({ path: `${output}/04-ruta9-volumen-y-silencio.png`, fullPage: true });
      await audioControls.locator('#drivingMuteAudio').uncheck();
      await page.getByRole('button', { name: 'Pausar' }).click();
      await expect(root).toHaveAttribute('data-audio-state', 'paused');
      await expect.poll(() => root.evaluate((element) => element.getAudioDiagnostics?.()?.contextState)).toBe('suspended');
      await page.getByRole('button', { name: 'Reanudar' }).click();
      await expect.poll(() => root.evaluate((element) => element.getAudioDiagnostics?.()?.contextState)).toBe('running');
    }

    await page.screenshot({ path: `${output}/${String(index + 5).padStart(2, '0')}-${route.folder}-conduccion.png`, fullPage: true });
    const audio = await root.evaluate((element) => element.getAudioDiagnostics?.());
    expect(audio?.trafficSources ?? 0).toBeLessThanOrEqual(1);
    page.once('dialog', (dialog) => dialog.accept());
    await page.locator('.edu-drive__header [data-session-command="exit"]').click();
    await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'welcome');
  }
  expect(errors).toEqual([]);
});
