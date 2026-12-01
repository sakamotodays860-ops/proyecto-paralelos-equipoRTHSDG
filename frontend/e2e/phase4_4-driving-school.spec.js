import { mkdir } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

const output = `artifacts/playwright/sprint_j3_7/education-${Date.now()}`;
const storedProgress = JSON.stringify({ version: 2, criteriaVersion: 'b4.4-1',
  lessons: { stop: { attempts: 2, bestScore: 83, status: 'completed' } },
  history: [{ id: 'saved-stop-session', lessonId: 'stop', status: 'completed', score: 83, exerciseCompleted: true }], integral: null });

test('technical practice evaluates a real session without erasing existing education progress', async ({ page }) => {
  test.setTimeout(150_000);
  await page.addInitScript((value) => localStorage.setItem('neon-rush-driving-school', value), storedProgress);
  await page.route('**/api/health', (route) => route.fulfill({ status: 200,
    contentType: 'application/json', body: '{"status":"ok"}' }));
  await mkdir(output, { recursive: true });
  await page.setViewportSize({ width: 1365, height: 860 });
  await page.goto('/');
  await page.getByRole('button', { name: /ESTUDIAR/ }).click();
  await expect(page.getByRole('heading', { name: 'Guía de estudio de conducción' })).toBeVisible();
  await page.getByRole('button', { name: 'INICIO' }).click();
  await page.locator('.menu-actions button[data-screen="urbanPractice"]').click();
  const world = page.locator('[data-urban-root]');
  await expect(world.locator('canvas')).toBeVisible();
  await expect(page.getByLabel('Escenario educativo')).toHaveValue('none');
  await page.screenshot({ path: `${output}/01-practica-pare-preparada.png` });
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await expect(page.locator('[data-session-status]')).toHaveText('Conduciendo');
  await page.keyboard.down('w');
  await expect.poll(async () => Number(await page.locator('[data-speed]').textContent()), { timeout: 8_000 }).toBeGreaterThan(0);
  await page.keyboard.up('w');
  await page.getByRole('button', { name: 'Finalizar' }).click();
  await expect(page.locator('[data-evaluation-summary]')).toBeVisible();
  await page.screenshot({ path: `${output}/02-evaluacion-tecnica.png` });
  const afterAttempt = await page.evaluate(() => JSON.parse(localStorage.getItem('neon-rush-driving-school')));
  expect(afterAttempt.lessons.stop.attempts).toBe(3);
  expect(afterAttempt.lessons.stop.bestScore).toBe(83);
  expect(afterAttempt.history.find(({ id }) => id === 'saved-stop-session')).toBeTruthy();
  expect(afterAttempt.history.at(-1)).toMatchObject({ lessonId: 'stop', exerciseCompleted: false });
  await page.getByRole('button', { name: 'INICIO' }).click();
  await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'welcome');
  const afterExit = await page.evaluate(() => JSON.parse(localStorage.getItem('neon-rush-driving-school')));
  expect(afterExit.lessons.stop.attempts).toBe(3);
  expect(afterExit.history.find(({ id }) => id === 'saved-stop-session')).toBeTruthy();
});

test('technical exercise selector retains all practical scenarios and confirms active-session exit', async ({ page }) => {
  test.setTimeout(60_000);
  await page.route('**/api/health', (route) => route.fulfill({ status: 200,
    contentType: 'application/json', body: '{"status":"ok"}' }));
  await page.goto('/');
  await page.locator('.menu-actions button[data-screen="urbanPractice"]').click();
  const selector = page.getByLabel('Escenario educativo');
  const expected = ['none', 'conflict', 'turn-left', 'turn-right', 'roundabout', 'parking',
    'parking-parallel', 'parking-reverse', 'cone-parking-battery', 'cone-parking-parallel',
    'cone-parking-reverse', 'cone-slalom', 'cone-precision'];
  await expect(selector.locator('option')).toHaveCount(expected.length);
  for (const mode of expected) await expect(selector.locator(`option[value="${mode}"]`)).toHaveCount(1);
  for (const mode of expected.slice(1)) await selector.selectOption(mode);
  await selector.selectOption('none');
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await expect(page.locator('[data-session-status]')).toHaveText('Conduciendo');
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'INICIO' }).click();
  await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'welcome');
});
