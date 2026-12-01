import { mkdir } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

const output = `artifacts/playwright/sprint_j3_7/run-${Date.now()}`;

test('J.3.7 conserva el menú aprobado y elimina los pasos de navegación educativos antiguos', async ({ page }) => {
  test.setTimeout(120_000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.route('**/api/health', (route) => route.fulfill({ status: 200,
    contentType: 'application/json', body: '{"status":"ok"}' }));
  await mkdir(output, { recursive: true });
  await page.setViewportSize({ width: 1365, height: 900 });
  await page.goto('/');

  await expect(page.locator('[data-screen="welcome"] .menu-title')).toContainText('CONDUCIR');
  await expect(page.locator('[data-screen="welcome"] .menu-sign')).toBeInViewport();
  await expect(page.locator('[data-menu-road]')).toBeVisible();
  await expect(page.locator('[data-menu-car]')).toHaveAttribute('src', '/brand/menu-car.svg');
  await expect(page.getByRole('heading', { name: /Formación vial en un solo lugar/ })).toHaveCount(0);
  await expect(page.getByText('Continúa tu formación')).toHaveCount(0);
  await expect(page.locator('.menu-actions [data-screen="urbanPractice"]')).toHaveText('PRÁCTICA TÉCNICA DE CONDUCCIÓN');
  await page.screenshot({ path: `${output}/01-menu-principal.png`, fullPage: true });

  await page.getByRole('button', { name: /ESTUDIAR/ }).click();
  await expect(page.getByRole('heading', { name: 'Guía de estudio de conducción' })).toBeVisible();
  await expect(page.locator('[data-study-chapter]')).toHaveCount(10);
  await expect(page.getByText(/GUÍA INTERACTIVA · ARCHIVOGUIA\.PDF/i)).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Escuela de conducción' })).toHaveCount(0);
  await expect(page.locator('[data-school-lessons]')).toHaveCount(0);
  await page.screenshot({ path: `${output}/02-guia-estudio.png`, fullPage: true });
  await page.getByRole('button', { name: 'INICIO' }).click();
  await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'welcome');

  await page.getByRole('button', { name: /EXAMEN TEÓRICO/ }).click();
  await expect(page.getByRole('heading', { name: 'Examen teórico de conducción' })).toBeVisible();
  await expect(page.locator('[data-theory-start]')).toBeEnabled();
  await expect(page.locator('[data-theory-question]')).toHaveCount(0);
  await page.screenshot({ path: `${output}/03-examen-teorico-activo.png`, fullPage: true });
  await page.getByRole('button', { name: 'INICIO' }).click();
  await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'welcome');

  await page.getByRole('button', { name: /EXAMEN PRÁCTICO/ }).click();
  await expect(page.locator('.edu-practical-routes .edu-route-row')).toHaveCount(3);
  for (const [id, label] of [
    ['ruta-9', 'Ruta 9 y Rotonda Los Libertadores'],
    ['mercado-petrolero', 'Mercado Barrio Petrolero'],
    ['centro-yacuiba', 'Centro de Yacuiba']
  ]) {
    const card = page.locator(`.edu-practical-routes button[data-route-id="${id}"]`);
    await expect(card).toBeVisible();
    await expect(card.locator('..')).toContainText(label);
    await expect(card.locator('..').locator('img')).toHaveAttribute('src', /.+/);
  }
  await page.screenshot({ path: `${output}/04-selector-rutas.png`, fullPage: true });
  await page.getByRole('button', { name: 'INICIO' }).click();
  await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'welcome');

  await page.getByRole('button', { name: /PRÁCTICA TÉCNICA DE CONDUCCIÓN/ }).click();
  const world = page.locator('[data-urban-world]');
  const canvas = world.locator('canvas');
  await expect(canvas).toBeVisible();
  const exercises = page.getByLabel('Escenario educativo');
  await expect(exercises.locator('option')).toHaveCount(13);
  for (const value of ['none', 'conflict', 'turn-left', 'turn-right', 'roundabout', 'parking',
    'parking-parallel', 'parking-reverse', 'cone-parking-battery', 'cone-parking-parallel',
    'cone-parking-reverse', 'cone-slalom', 'cone-precision']) {
    await expect(exercises.locator(`option[value="${value}"]`)).toHaveCount(1);
  }
  await exercises.selectOption('cone-precision');
  await page.screenshot({ path: `${output}/05-practica-tecnica-lista.png`, fullPage: true });
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await expect(page.locator('[data-session-status]')).toHaveText('Conduciendo');
  await page.keyboard.down('w');
  await expect.poll(async () => Number(await page.locator('[data-speed]').textContent()), { timeout: 8_000 }).toBeGreaterThan(0);
  await page.keyboard.up('w');
  await page.screenshot({ path: `${output}/06-practica-en-conduccion.png`, fullPage: true });
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'INICIO' }).click();
  await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'welcome');

  await page.getByRole('button', { name: 'Configuración' }).click();
  await expect(page.getByRole('dialog', { name: 'Configuración' })).toBeVisible();
  await page.getByLabel(/Volumen general/).fill('42');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('neon-rush-audio-settings') || '{}').master)).toBe(42);

  await page.getByRole('button', { name: 'Modo arcade' }).click();
  await expect(page.getByRole('heading', { name: 'NEON RUSH' })).toBeVisible();
  await page.getByRole('button', { name: /Volver al menú principal/ }).click();
  await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'welcome');
  expect(errors).toEqual([]);
});
