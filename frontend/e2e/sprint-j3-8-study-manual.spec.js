import { mkdir } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

const output = `artifacts/playwright/sprint_j3_9/run-${Date.now()}`;

test('J.3.9 abre el manual, valida imágenes, navega, persiste progreso y conserva los accesos existentes', async ({ page }) => {
  test.setTimeout(120_000);
  await mkdir(output, { recursive: true });
  await page.route('**/api/health', (route) => route.fulfill({ status: 200,
    contentType: 'application/json', body: '{"status":"ok"}' }));
  await page.setViewportSize({ width: 1365, height: 900 });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /CONDUCIR YACUIBA 3D/ })).toBeVisible();
  await page.screenshot({ path: `${output}/01-menu-principal.png`, fullPage: true });

  const theoryStorageBefore = await page.evaluate(() => Object.fromEntries(
    Object.keys(localStorage).filter((key) => /theory|question|pregunta/i.test(key)).map((key) => [key, localStorage.getItem(key)])
  ));
  await page.getByRole('button', { name: /ESTUDIAR/ }).click();
  await expect(page.locator('[data-study-guide-entry]')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Guía de estudio de conducción' })).toBeVisible();
  await expect(page.getByText('Educación vial y conocimientos básicos para conducir responsablemente.')).toBeVisible();
  await page.screenshot({ path: `${output}/02-entrada-estudiar.png`, fullPage: true });
  await expect(page.locator('[data-study-chapter]')).toHaveCount(10);
  await page.screenshot({ path: `${output}/03-indice-manual.png`, fullPage: true });
  await expect(page.getByText('Elige un capítulo')).toBeVisible();
  await expect(page.getByText('prácticas PARE', { exact: false })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Escuela de conducción' })).toHaveCount(0);
  await expect(page.getByText(/GUÍA INTERACTIVA · ARCHIVOGUIA\.PDF/i)).toHaveCount(0);

  await page.getByRole('button', { name: /Fundamentos del tránsito/ }).click();
  await expect(page.locator('[data-study-chapter-content="manual-fundamentos"]')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Qué entendemos por tránsito' })).toBeVisible();
  await page.screenshot({ path: `${output}/04-capitulo-fundamentos.png`, fullPage: true });
  const viewed = await page.evaluate(() => JSON.parse(localStorage.getItem('neon-rush-driving-school')));
  expect(viewed.studyLessons['manual-fundamentos'].status).toBe('viewed');
  expect(viewed.studyLessons['manual-fundamentos'].studiedAt).toBeNull();

  await page.getByRole('button', { name: 'Capítulo siguiente' }).click();
  await expect(page.locator('[data-study-chapter-content="manual-manejo-defensivo"]')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Manejo defensivo y factores de riesgo' })).toBeVisible();
  await page.screenshot({ path: `${output}/05-navegacion-capitulo.png`, fullPage: true });
  await page.getByRole('button', { name: 'Volver al índice' }).click();
  await expect(page.getByText('Elige un capítulo')).toBeVisible();
  await page.screenshot({ path: `${output}/06-indice-retorno.png`, fullPage: true });

  await page.getByRole('button', { name: /Señalización vial/ }).click();
  const signalChapter = page.locator('[data-study-chapter-content="manual-senalizacion"]');
  await expect(signalChapter).toBeVisible();
  await expect(signalChapter.locator('[data-signal-illustration]')).toHaveCount(5);
  await expect(signalChapter.getByText(/aplicación local pendiente/i).first()).toBeVisible();
  await expect(signalChapter.getByText(/licencia o autorización/i)).toBeVisible();
  await expect(signalChapter.getByText(/no se inventan gestos ni ilustraciones/i)).toBeVisible();
  expect(await signalChapter.locator('img').evaluateAll((images) => images.every((img) => img.alt && img.title && img.complete && img.naturalWidth > 0))).toBe(true);
  expect(await signalChapter.locator('img').evaluateAll((images) => images.some((img) => /airport|aeropuerto/i.test(`${img.src} ${img.alt} ${img.title}`)))).toBe(false);
  await page.screenshot({ path: `${output}/07-senalizacion-ilustraciones.png`, fullPage: true });
  await signalChapter.screenshot({ path: `${output}/07b-capitulo-senalizacion-completo.png` });
  const signalFigures = signalChapter.locator('[data-signal-illustration]');
  for (let index = 0; index < await signalFigures.count(); index += 1) {
    const signalId = await signalFigures.nth(index).getAttribute('data-signal-illustration');
    await signalFigures.nth(index).screenshot({ path: `${output}/senal-${signalId}.png` });
  }
  await page.getByRole('button', { name: 'Volver al índice' }).click();

  await page.getByRole('button', { name: /Fundamentos del tránsito/ }).click();
  await page.getByRole('button', { name: 'Marcar como estudiado' }).click();
  await expect(page.getByText('Capítulo marcado como estudiado')).toBeVisible();
  await page.screenshot({ path: `${output}/08-progreso-estudiado.png`, fullPage: true });
  await page.reload();
  await page.getByRole('button', { name: /ESTUDIAR/ }).click();
  await page.getByRole('button', { name: /Fundamentos del tránsito/ }).click();
  await expect(page.getByText('Capítulo marcado como estudiado')).toBeVisible();
  const persisted = await page.evaluate(() => JSON.parse(localStorage.getItem('neon-rush-driving-school')));
  expect(persisted.studyLessons['manual-fundamentos'].status).toBe('studied');
  await page.getByRole('button', { name: 'INICIO' }).click();
  await expect(page.locator('#ui-container')).toHaveAttribute('data-screen', 'welcome');
  await page.screenshot({ path: `${output}/09-regreso-inicio.png`, fullPage: true });

  await page.getByRole('button', { name: /EXAMEN PRÁCTICO/ }).click();
  await expect(page.locator('.edu-practical-routes .edu-route-row')).toHaveCount(3);
  await page.getByRole('button', { name: 'INICIO' }).click();
  await page.getByRole('button', { name: /PRÁCTICA TÉCNICA DE CONDUCCIÓN/ }).click();
  await expect(page.getByLabel('Escenario educativo').locator('option')).toHaveCount(13);
  const theoryStorageAfter = await page.evaluate(() => Object.fromEntries(
    Object.keys(localStorage).filter((key) => /theory|question|pregunta/i.test(key)).map((key) => [key, localStorage.getItem(key)])
  ));
  expect(theoryStorageAfter).toEqual(theoryStorageBefore);
});
