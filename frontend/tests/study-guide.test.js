import assert from 'node:assert/strict';
import test from 'node:test';
import { STUDY_LESSONS, STUDY_MODULES, studyModuleProgress } from '../src/data/study/StudyGuide.js';

test('study guide uses stable ids and gives every lesson page provenance and instructional content', () => {
  assert.equal(new Set(STUDY_MODULES.map(({ id }) => id)).size, STUDY_MODULES.length);
  assert.equal(new Set(STUDY_LESSONS.map(({ id }) => id)).size, STUDY_LESSONS.length);
  for (const lesson of STUDY_LESSONS) {
    assert.ok(STUDY_MODULES.some(({ id }) => id === lesson.moduleId), `${lesson.id} module exists`);
    assert.ok(lesson.pages.length > 0, `${lesson.id} has PDF provenance`);
    assert.ok(lesson.objective.length > 30, `${lesson.id} has an objective`);
    assert.ok(lesson.sections.length > 0, `${lesson.id} has real lesson text`);
    assert.ok(lesson.sources.some(({ kind }) => kind === 'document'), `${lesson.id} identifies the PDF`);
  }
});

test('speed, turning-distance, line-marking and roundabout conflicts stay flagged', () => {
  for (const id of ['velocidad-contrastes', 'maniobras-direccionales', 'demarcaciones-lectura', 'prioridad-y-circulacion']) {
    const lesson = STUDY_LESSONS.find((entry) => entry.id === id);
    assert.match(lesson.normativeStatus, /pendiente|Discrepancia|Advertencia/i);
  }
});

test('signal lesson identifies legible PDF examples and their categories/pages without treating diagrams as official', () => {
  const lesson = STUDY_LESSONS.find((entry) => entry.id === 'funcion-clases-senales');
  assert.ok(lesson.pages.includes(12) && lesson.pages.includes(45));
  assert.match(lesson.sections.map(({ text }) => text).join(' '), /preventiva.*curva/i);
  assert.match(lesson.sections.map(({ text }) => text).join(' '), /reglamentaria.*prohibición de adelantamiento/i);
  assert.match(lesson.sections.map(({ text }) => text).join(' '), /no.*reconstruir fielmente sus pictogramas/i);
});

test('module progress counts only the explicit studied state', () => {
  const statuses = { 'transito-elementos': { status: 'viewed' }, 'riesgo-cansancio': { status: 'studied' } };
  assert.deepEqual(studyModuleProgress('fundamentos', statuses), { total: 1, studied: 0, viewed: 1, percent: 0 });
  assert.deepEqual(studyModuleProgress('seguridad', statuses), { total: 1, studied: 1, viewed: 0, percent: 100 });
});
