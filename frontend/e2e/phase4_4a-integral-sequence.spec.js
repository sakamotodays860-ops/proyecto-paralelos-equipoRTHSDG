import { expect, test } from '@playwright/test';

test('existing education ledger and exercise scenarios survive removal of the old activity selector', async ({ page }) => {
  const prior = JSON.stringify({ version: 3, criteriaVersion: 'b4.4-1',
    lessons: { stop: { attempts: 1, bestScore: 82, lastScore: 82, status: 'completed', lastAt: 10 } },
    studyLessons: { 'paso-peatonal': { status: 'studied', lastViewedAt: 11, studiedAt: 12 } },
    history: [{ id: 'saved-stop-session', lessonId: 'stop', at: 10, status: 'completed', score: 82,
      exerciseCompleted: true, criteriaVersion: 'b4.4-1', verifiedRuleEvents: 1,
      simulatedExerciseEvents: 0, positiveActions: 1, eventTypes: ['stop-sign-completed'], errors: [], correctActions: [], conePractice: null }],
    integral: { stageIndex: 1, active: true, completedAt: null,
      results: [{ lessonId: 'stop', score: 82, status: 'completed', exerciseCompleted: true, errors: [], correctActions: [] }] } });
  await page.addInitScript((value) => localStorage.setItem('neon-rush-driving-school', value), prior);
  await page.route('**/api/health', (route) => route.fulfill({ status: 200,
    contentType: 'application/json', body: '{"status":"ok"}' }));
  await page.goto('/');
  await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'welcome');
  await page.locator('.menu-actions button[data-screen="urbanPractice"]').click();
  const selector = page.getByLabel('Escenario educativo');
  const modes = ['none', 'conflict', 'turn-left', 'turn-right', 'roundabout', 'parking',
    'parking-parallel', 'parking-reverse', 'cone-parking-battery', 'cone-parking-parallel',
    'cone-parking-reverse', 'cone-slalom', 'cone-precision'];
  await expect(selector.locator('option')).toHaveCount(modes.length);
  expect(await selector.locator('option').evaluateAll((options) => options.map((option) => option.value))).toEqual(modes);
  await selector.selectOption('cone-precision');
  await expect(selector).toHaveValue('cone-precision');
  expect(await page.evaluate(() => localStorage.getItem('neon-rush-driving-school'))).toBe(prior);
  await page.getByRole('button', { name: 'INICIO' }).click();
  await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'welcome');
  expect(await page.evaluate(() => localStorage.getItem('neon-rush-driving-school'))).toBe(prior);
});
