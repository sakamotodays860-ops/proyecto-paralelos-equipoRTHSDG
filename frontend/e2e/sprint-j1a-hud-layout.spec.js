import { mkdir } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

const output = `artifacts/playwright/sprint_j_1a/run-${Date.now()}`;
const routes = [
  { id: 'ruta-9', folder: 'ruta9' },
  { id: 'mercado-petrolero', folder: 'mercado-petrolero' },
  { id: 'centro-yacuiba', folder: 'centro-yacuiba' }
];

function overlaps(a, b, tolerance = 1) {
  return a.x < b.x + b.width - tolerance && a.x + a.width > b.x + tolerance
    && a.y < b.y + b.height - tolerance && a.y + a.height > b.y + tolerance;
}

test('J.1A HUD map and assistance panels reflow without overlap across all geographic routes', async ({ page }) => {
  test.setTimeout(360_000);
  await page.route('**/api/health', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"ok"}' }));

  for (const [index, route] of routes.entries()) {
    await mkdir(`${output}/${route.folder}`, { recursive: true });
    const viewport = index === 0 ? { width: 1280, height: 900 } : index === 1 ? { width: 900, height: 760 } : { width: 640, height: 700 };
    await page.setViewportSize(viewport);
    await page.goto('/');
    await page.locator('.menu-mode[data-screen="practicalExam"]').click();
    await page.locator(`button[data-route-id="${route.id}"]`).click();

    const world = page.locator('[data-urban-world]');
    const map = page.locator('[data-geographic-minimap]');
    const widget = page.locator('[data-minimap-widget]');
    const message = page.locator('[data-pedestrian-legend]');
    const controls = page.locator('[data-minimap-action="expand"]');
    const assistance = page.locator('[data-driver-assistance]');
    const instructor = page.locator('.geo-driver-assistance .edu-drive__instructor');
    const panel = page.locator('[data-performance-panel]');
    const toggle = page.locator('[data-performance-diagnostics]');
    const sceneCanvas = page.locator('[data-geo-canvas]');

    await expect(world).toHaveAttribute('data-route-id', route.id, { timeout: 30_000 });
    await expect(map).toBeVisible();
    await expect(message).toBeVisible();
    await expect(toggle).not.toBeChecked();
    await expect(panel).toBeHidden();
    await expect(sceneCanvas).toBeAttached();

    const reducedMap = await map.boundingBox();
    const reducedMessage = await message.boundingBox();
    const reducedWidget = await widget.boundingBox();
    expect(reducedMessage.y).toBeGreaterThanOrEqual(reducedMap.y + reducedMap.height);
    expect(reducedWidget.x + reducedWidget.width).toBeLessThanOrEqual((await world.boundingBox()).x + (await world.boundingBox()).width + 1);
    await page.screenshot({ path: `${output}/${route.folder}/minimapa-reducido.png` });

    const expansionTransition = widget.evaluate((element) => new Promise((resolve) => {
      const fallback = setTimeout(resolve, 1_000);
      element.addEventListener('transitionend', (event) => {
        if (event.target === element && event.propertyName === 'width') { clearTimeout(fallback); resolve(); }
      }, { once: true });
    }));
    await controls.click();
    await expect(world).toHaveAttribute('data-minimap-expanded', 'true');
    await expansionTransition;
    const expandedMap = await map.boundingBox();
    const expandedMessage = await message.boundingBox();
    expect(expandedMessage.y).toBeGreaterThan(reducedMessage.y + 30);
    expect(expandedMessage.y).toBeGreaterThanOrEqual(expandedMap.y + expandedMap.height);
    expect(overlaps(expandedMap, expandedMessage)).toBe(false);
    await page.screenshot({ path: `${output}/${route.folder}/minimapa-ampliado-mensaje-desplazado.png` });

    await page.getByRole('button', { name: 'Cambiar a vista general' }).click();
    await expect(world).toHaveAttribute('data-minimap-mode', 'overview');
    await page.getByRole('button', { name: 'Seguir vehículo en el minimapa' }).click();
    await expect(world).toHaveAttribute('data-minimap-mode', 'follow');
    await page.getByRole('button', { name: 'Reducir minimapa' }).click();
    await expect(world).toHaveAttribute('data-minimap-expanded', 'false');
    await expect.poll(async () => Math.abs((await message.boundingBox()).y - reducedMessage.y)).toBeLessThan(2);
    await page.screenshot({ path: `${output}/${route.folder}/minimapa-reducido-mensaje-restaurado.png` });

    const assistanceBefore = await assistance.boundingBox();
    const instructorBefore = await instructor.boundingBox();
    expect(Math.abs(assistanceBefore.x - instructorBefore.x)).toBeLessThan(1);
    expect(Math.abs(assistanceBefore.y - instructorBefore.y)).toBeLessThan(1);
    expect(Math.abs(assistanceBefore.height - instructorBefore.height)).toBeLessThan(2);

    await toggle.check();
    await expect(panel).toBeVisible();
    const panelRect = await panel.boundingBox();
    const instructorRect = await instructor.boundingBox();
    const minimapRect = await widget.boundingBox();
    expect(Math.abs(panelRect.x - instructorRect.x)).toBeLessThan(1);
    expect(panelRect.y + panelRect.height).toBeLessThanOrEqual(instructorRect.y + 1);
    expect(overlaps(panelRect, instructorRect)).toBe(false);
    expect(overlaps(panelRect, minimapRect)).toBe(false);
    expect(panelRect.x + panelRect.width).toBeLessThanOrEqual((await world.boundingBox()).x + (await world.boundingBox()).width + 1);
    await page.screenshot({ path: `${output}/${route.folder}/diagnostico-encima-instructor.png` });

    await page.locator('[data-start-session]').click();
    await expect(page.locator('[data-session-status]')).toHaveText('Conduciendo');
    const start = await world.evaluate((element) => [Number(element.dataset.vehicleX), Number(element.dataset.vehicleZ)]);
    await page.keyboard.down('w');
    await expect.poll(async () => world.evaluate((element, origin) => Math.hypot(
      Number(element.dataset.vehicleX) - origin[0], Number(element.dataset.vehicleZ) - origin[1]
    ), start), { timeout: 15_000 }).toBeGreaterThan(0.3);
    await page.keyboard.up('w');
    await expect.poll(async () => world.evaluate((element) => Math.hypot(
      Number(element.dataset.vehicleX) - Number(element.dataset.minimapCenterX),
      Number(element.dataset.vehicleZ) - Number(element.dataset.minimapCenterZ)
    ))).toBeLessThan(0.02);
    await expect.poll(async () => Number(await panel.locator('[data-performance-drawCalls]').textContent())).toBeGreaterThan(0);
    const downloadPromise = page.waitForEvent('download');
    await page.locator('[data-performance-download]').click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.json$/);
    await download.saveAs(`${output}/${route.folder}/diagnostico-rendimiento.json`);
    await page.screenshot({ path: `${output}/${route.folder}/diagnostico-activado.png` });

    await toggle.uncheck();
    await expect(panel).toBeHidden();
    const assistanceAfter = await assistance.boundingBox();
    const instructorAfter = await instructor.boundingBox();
    expect(Math.abs(assistanceAfter.y - instructorAfter.y)).toBeLessThan(1);
    expect(Math.abs(assistanceAfter.height - instructorAfter.height)).toBeLessThan(2);
    await page.screenshot({ path: `${output}/${route.folder}/diagnostico-desactivado-sin-espacio-vacio.png` });

    await page.keyboard.press('c');
    await expect(world).toHaveAttribute('data-camera', 'first-person');
    await expect(sceneCanvas).toBeAttached();
    await expect.poll(async () => Number(await world.getAttribute('data-draw-calls'))).toBeGreaterThan(0);
    await page.keyboard.press('c');
    await expect(world).toHaveAttribute('data-camera', 'third-person');
    await page.screenshot({ path: `${output}/${route.folder}/ruta-conduccion-camara-render-activo.png` });
  }
});
