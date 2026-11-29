import { expect, test } from '@playwright/test';

test('J.3.8 manual preserves previous learning history and records new chapters explicitly', async ({ page }) => {
  const prior = JSON.stringify({ version: 2, criteriaVersion: 'b4.4-1',
    lessons: { stop: { attempts: 2, bestScore: 83, status: 'completed' } },
    history: [{ lessonId: 'stop', status: 'completed', score: 83, exerciseCompleted: true }], integral: null });
  await page.addInitScript((value) => localStorage.setItem('neon-rush-driving-school', value), prior);
  await page.route('**/api/health', (route) => route.fulfill({ status: 200,
    contentType: 'application/json', body: '{"status":"ok"}' }));
  await page.goto('/');
  await page.getByRole('button', { name: /ESTUDIAR/ }).click();
  await expect(page.locator('[data-study-guide-entry]')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Guía de estudio de conducción' })).toBeVisible();
  await expect(page.locator('[data-study-chapter]')).toHaveCount(10);
  await expect(page.locator('[data-study-module]')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Escuela de conducción' })).toHaveCount(0);
  await expect(page.locator('[data-school-history]')).toHaveCount(0);
  await page.getByRole('button', { name: /Fundamentos del tránsito/ }).click();
  await expect(page.locator('[data-study-chapter-content="manual-fundamentos"]')).toBeVisible();
  await expect(page.getByText('El manual presenta el tránsito como el desplazamiento', { exact: false })).toBeVisible();
  const consulted = await page.evaluate(() => JSON.parse(localStorage.getItem('neon-rush-driving-school')));
  expect(consulted.lessons.stop.attempts).toBe(2);
  expect(consulted.history).toHaveLength(1);
  expect(consulted.studyLessons['manual-fundamentos'].status).toBe('viewed');
  expect(consulted.studyLessons['manual-fundamentos'].studiedAt).toBeNull();
  await page.getByRole('button', { name: 'Marcar como estudiado' }).click();
  await expect(page.getByText('Capítulo marcado como estudiado')).toBeVisible();
  await page.getByRole('button', { name: 'INICIO' }).click();
  await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'welcome');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('neon-rush-driving-school')));
  expect(saved.lessons.stop.attempts).toBe(2);
  expect(saved.history).toHaveLength(1);
  expect(saved.studyLessons['manual-fundamentos'].status).toBe('studied');
});
