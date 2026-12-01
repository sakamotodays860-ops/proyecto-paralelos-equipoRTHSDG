import { mkdir } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { THEORY_QUESTION_BANK } from '../src/data/education/TheoryQuestionBank.js';

const output = `artifacts/playwright/sprint_j3_10/run-${Date.now()}`;
const byId = new Map(THEORY_QUESTION_BANK.map((question) => [question.id, question]));

async function openExam(page) {
  await page.getByRole('button', { name: /EXAMEN TEÓRICO/ }).click();
  await expect(page.getByRole('heading', { name: 'Examen teórico de conducción' })).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('[data-theory-start]')).toBeEnabled({ timeout: 30_000 });
  await page.locator('[data-theory-start]').click();
  await expect(page.locator('.theory-question[data-question-id]')).toBeVisible();
}

async function answerAttempt(page, correctCount) {
  for (let index = 0; index < 20; index += 1) {
    const questionId = await page.locator('.theory-question').getAttribute('data-question-id');
    const source = byId.get(questionId);
    expect(source, `Pregunta ${questionId} debe existir en el banco auditado`).toBeTruthy();
    let optionId = source.correctOptionId;
    if (index >= correctCount) optionId = source.options.find(({ id }) => id !== source.correctOptionId).id;
    if (index === 0 && correctCount > 0) {
      const wrong = source.options.find(({ id }) => id !== source.correctOptionId).id;
      await page.locator(`.theory-question input[data-option-id="${wrong}"]`).check();
      await page.getByRole('button', { name: 'SIGUIENTE' }).click();
      await page.getByRole('button', { name: 'ANTERIOR' }).click();
      await expect(page.locator(`.theory-question input[data-option-id="${wrong}"]`)).toBeChecked();
    }
    await page.locator(`.theory-question input[data-option-id="${optionId}"]`).check();
    if (index === 0) await page.screenshot({ path: `${output}/02-pregunta-01.png`, fullPage: true });
    if (index === 9) await page.screenshot({ path: `${output}/03-pregunta-10.png`, fullPage: true });
    if (index < 19) await page.getByRole('button', { name: 'SIGUIENTE' }).click();
  }
  await page.getByRole('button', { name: 'FINALIZAR' }).click();
}

test('J.3.10 examen real: aprobación, reprobación, revisión, capítulo enlazado e historial persistente', async ({ page }) => {
  test.setTimeout(120_000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.route('**/api/health', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"ok"}' }));
  await mkdir(output, { recursive: true });
  await page.setViewportSize({ width: 1365, height: 900 });
  await page.goto('/');

  await page.getByRole('button', { name: /EXAMEN TEÓRICO/ }).click();
  await expect(page.getByRole('heading', { name: 'Examen teórico de conducción' })).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('[data-theory-start]')).toBeEnabled({ timeout: 30_000 });
  await expect(page.getByText('60 de 60 preguntas elegibles')).toBeVisible();
  await page.screenshot({ path: `${output}/01-inicio-examen.png`, fullPage: true });
  await page.locator('[data-theory-start]').click();
  await expect(page.locator('.theory-question')).toBeVisible();
  await expect(page.locator('.theory-option')).toHaveCount(4);
  await expect(page.locator('.theory-progress')).toHaveAttribute('max', '20');
  await page.screenshot({ path: `${output}/02-pregunta-01.png`, fullPage: true });
  // Return to the introduction before the reusable answer helper starts its own test attempt.
  await page.getByRole('button', { name: 'INICIO' }).click();

  await openExam(page);
  await page.screenshot({ path: `${output}/02-pregunta-01.png`, fullPage: true });
  await answerAttempt(page, 16);
  await expect(page.locator('[data-theory-result]')).toContainText('80');
  await expect(page.getByRole('heading', { name: 'APROBADO' })).toBeVisible();
  await page.screenshot({ path: `${output}/04-examen-entregado.png`, fullPage: true });
  await page.screenshot({ path: `${output}/04-aprobado.png`, fullPage: true });
  await page.getByRole('button', { name: 'REVISAR RESPUESTAS' }).click();
  await expect(page.locator('.theory-review-card')).toHaveCount(20);
  await expect(page.locator('.theory-review-card').first()).toContainText('Respuesta correcta');
  await expect(page.locator('.theory-review-card').first()).toContainText('Procedencia');
  await expect(page.locator('.theory-review-card').first().getByRole('button', { name: 'ESTUDIAR ESTE TEMA' })).toBeVisible();
  await page.screenshot({ path: `${output}/05-revision.png`, fullPage: true });
  await page.locator('.theory-review-card').first().getByRole('button', { name: 'ESTUDIAR ESTE TEMA' }).click();
  await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'studyGuideEntry');
  await expect(page.locator('[data-study-chapter-content] h2')).toBeVisible();
  await page.screenshot({ path: `${output}/06-capitulo-vinculado.png`, fullPage: true });
  await page.getByRole('button', { name: 'INICIO' }).click();
  await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'welcome');
  await page.screenshot({ path: `${output}/09-regreso-menu.png`, fullPage: true });

  await page.reload();
  await page.getByRole('button', { name: /EXAMEN TEÓRICO/ }).click();
  await expect(page.getByRole('heading', { name: 'Examen teórico de conducción' })).toBeVisible();
  await expect(page.locator('.theory-history li')).toHaveCount(1);
  await page.locator('.theory-history').scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${output}/07-historial-persistente.png`, fullPage: true });
  await page.getByRole('button', { name: /APROBADO · 80\/100/ }).click();
  await expect(page.locator('.theory-review-card')).toHaveCount(20);
  await page.screenshot({ path: `${output}/07b-revision-recuperada.png`, fullPage: true });
  await page.getByRole('button', { name: 'INICIO' }).click();
  await openExam(page);
  await answerAttempt(page, 15);
  await expect(page.getByRole('heading', { name: 'REPROBADO' })).toBeVisible();
  await expect(page.locator('[data-theory-result]')).toContainText('75');
  await page.screenshot({ path: `${output}/08-reprobado.png`, fullPage: true });
  expect(errors).toEqual([]);
});
