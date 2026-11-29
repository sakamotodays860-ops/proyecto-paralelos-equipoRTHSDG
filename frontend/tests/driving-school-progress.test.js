import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createDrivingSchoolProgress, recordDrivingSchoolResult, recordTheoryExamAttempt, moduleProgress,
  integralSummary, loadDrivingSchoolProgress, saveDrivingSchoolProgress,
  markStudyLessonViewed, markStudyLessonStudied,
  DRIVING_SCHOOL_KEY, DRIVING_SCHOOL_VERSION, validateDrivingSchoolProgress
} from '../src/storage/DrivingSchoolProgress.js';

function storageWith(raw = null) {
  const values = new Map();
  if (raw !== null) values.set(DRIVING_SCHOOL_KEY, raw);
  return { values, getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
}

test('lesson attempts, scores and module completion persist without personal data', () => {
  const storage = storageWith();
  let progress = recordDrivingSchoolResult(createDrivingSchoolProgress(), {
    lessonId: 'stop', id: 'session-a', status: 'completed', exerciseCompleted: true, score: 82,
    verifiedRuleEvents: 0, simulatedExerciseEvents: 2, positiveActions: 1,
    eventTypes: ['stop-sign-stopped']
  }, 1234);
  assert.equal(saveDrivingSchoolProgress(progress, storage), true);
  const loaded = loadDrivingSchoolProgress(storage);
  assert.equal(loaded.lessons.stop.attempts, 1);
  assert.equal(loaded.lessons.stop.bestScore, 82);
  assert.equal(moduleProgress(loaded, 'fundamentals').done, 1);
  assert.equal(loaded.history[0].criteriaVersion, 'b4.4-1');
  assert.equal(Object.hasOwn(loaded.history[0], 'name'), false);
});

test('retries preserve best, update latest, and abandoned sessions do not mark completion', () => {
  let progress = createDrivingSchoolProgress();
  progress = recordDrivingSchoolResult(progress, { lessonId: 'yield', status: 'completed', exerciseCompleted: true, score: 90 }, 10);
  progress = recordDrivingSchoolResult(progress, { lessonId: 'yield', status: 'completed', exerciseCompleted: true, score: 65 }, 20);
  progress = recordDrivingSchoolResult(progress, { lessonId: 'yield', status: 'abandoned', score: 40 }, 30);
  assert.equal(progress.lessons.yield.attempts, 3);
  assert.equal(progress.lessons.yield.bestScore, 90);
  assert.equal(progress.lessons.yield.lastScore, 65);
  assert.equal(progress.lessons.yield.status, 'completed');
  assert.equal(progress.history.at(-1).status, 'abandoned');
});

test('invalid and old payloads recover to defaults and validation bounds corrupt fields', () => {
  assert.equal(loadDrivingSchoolProgress(storageWith('{broken')).history.length, 0);
  assert.equal(loadDrivingSchoolProgress(storageWith(JSON.stringify({ version: 0, lessons: { stop: { attempts: 99 } } }))).lessons.stop.attempts, 99);
  const valid = validateDrivingSchoolProgress({ version: DRIVING_SCHOOL_VERSION, lessons: { stop: { attempts: -3, bestScore: 500, status: 'other' }, unknown: { attempts: 10 } }, history: [{ lessonId: 'unknown' }] });
  assert.deepEqual(valid.lessons.stop, { attempts: 0, bestScore: 100, lastScore: null, status: 'not-started', lastAt: null });
  assert.equal(valid.history.length, 0);
});

test('integral outcome aggregates only completed actual stages against six stages', () => {
  assert.deepEqual(integralSummary([{ lessonId: 'stop', status: 'completed', exerciseCompleted: true, score: 90 }, { lessonId: 'yield', status: 'abandoned', score: 0 }]), {
    completed: 1, total: 6, score: 15, needsPractice: true
  });
});

test('session closure without the lesson objective is recorded as practice, not completion', () => {
  const progress = recordDrivingSchoolResult(createDrivingSchoolProgress(), {
    lessonId: 'roundabout', status: 'completed', exerciseCompleted: false, score: 100
  }, 500);
  assert.equal(progress.lessons.roundabout.status, 'needs-practice');
  assert.equal(progress.lessons.roundabout.bestScore, null);
  assert.equal(progress.history[0].status, 'completed');
  assert.equal(progress.history[0].exerciseCompleted, false);
});

test('version 1 progress migrates and cone test attempts persist independently of score', () => {
  const storage = storageWith(JSON.stringify({ version: 1, lessons: { stop: { attempts: 2, bestScore: 75, status: 'completed' } }, history: [] }));
  const migrated = loadDrivingSchoolProgress(storage);
  assert.equal(migrated.version, DRIVING_SCHOOL_VERSION);
  assert.equal(migrated.lessons.stop.attempts, 2);
  const result = recordDrivingSchoolResult(migrated, { lessonId: 'cone-slalom', id: 'cone-session', status: 'completed',
    exerciseCompleted: false, score: 88, conePractice: { id: 'cone-slalom', status: 'failed', opportunitiesUsed: 2,
      attempts: [{ contacts: ['cone-a'], elapsedSeconds: 4 }, { contacts: ['cone-b'], elapsedSeconds: 5 }] } }, 60);
  assert.equal(result.history[0].status, 'failed');
  assert.deepEqual(result.history[0].conePractice.conesHit, ['cone-a', 'cone-b']);
  assert.equal(result.lessons['cone-slalom'].status, 'needs-practice');
});

test('version two progress migrates intact and adds an empty study-guide ledger', () => {
  const storage = storageWith(JSON.stringify({ version: 2, criteriaVersion: 'b4.4-1',
    lessons: { stop: { attempts: 2, bestScore: 83, status: 'completed' } },
    history: [{ lessonId: 'stop', status: 'completed', score: 83, exerciseCompleted: true }], integral: null }));
  const migrated = loadDrivingSchoolProgress(storage);
  assert.equal(migrated.version, DRIVING_SCHOOL_VERSION);
  assert.equal(migrated.lessons.stop.attempts, 2);
  assert.equal(migrated.lessons.stop.bestScore, 83);
  assert.equal(migrated.history.length, 1);
  assert.deepEqual(migrated.studyLessons, {});
});

test('study progress distinguishes viewed from explicitly studied and never downgrades', () => {
  let progress = createDrivingSchoolProgress();
  progress = markStudyLessonViewed(progress, 'funcion-clases-senales', 100);
  assert.deepEqual(progress.studyLessons['funcion-clases-senales'], { status: 'viewed', lastViewedAt: 100, studiedAt: null });
  progress = markStudyLessonStudied(progress, 'funcion-clases-senales', 200);
  assert.equal(progress.studyLessons['funcion-clases-senales'].status, 'studied');
  assert.equal(progress.studyLessons['funcion-clases-senales'].studiedAt, 200);
  progress = markStudyLessonViewed(progress, 'funcion-clases-senales', 300);
  assert.equal(progress.studyLessons['funcion-clases-senales'].status, 'studied');
  assert.equal(progress.studyLessons['funcion-clases-senales'].lastViewedAt, 300);
  assert.equal(markStudyLessonStudied(progress, 'inventada', 400).studyLessons.inventada, undefined);
  const storage = storageWith();
  assert.equal(saveDrivingSchoolProgress(progress, storage), true);
  assert.equal(loadDrivingSchoolProgress(storage).studyLessons['funcion-clases-senales'].status, 'studied');
});

test('new manual chapter ids coexist with existing exercise and study history', () => {
  const prior = { version: DRIVING_SCHOOL_VERSION, criteriaVersion: 'b4.4-1',
    lessons: { stop: { attempts: 2, bestScore: 83, lastScore: 83, status: 'completed' } },
    studyLessons: { 'funcion-clases-senales': { status: 'studied', lastViewedAt: 10, studiedAt: 20 } },
    history: [{ id: 'historic', lessonId: 'stop', at: 20, durationSeconds: 8, score: 83, status: 'completed', exerciseCompleted: true }], integral: null };
  let progress = markStudyLessonViewed(prior, 'manual-fundamentos', 30);
  assert.equal(progress.lessons.stop.attempts, 2);
  assert.equal(progress.history[0].id, 'historic');
  assert.equal(progress.studyLessons['funcion-clases-senales'].status, 'studied');
  assert.deepEqual(progress.studyLessons['manual-fundamentos'], { status: 'viewed', lastViewedAt: 30, studiedAt: null });
  progress = markStudyLessonStudied(progress, 'manual-fundamentos', 40);
  const persisted = loadDrivingSchoolProgress(storageWith(JSON.stringify(progress)));
  assert.equal(persisted.studyLessons['manual-fundamentos'].status, 'studied');
  assert.equal(persisted.history[0].id, 'historic');
  assert.equal(persisted.studyLessons['funcion-clases-senales'].status, 'studied');
});

test('theory exam attempts persist once with a review snapshot and preserve prior education records', () => {
  const storage = storageWith();
  const prior = { version: DRIVING_SCHOOL_VERSION, criteriaVersion: 'b4.4-1',
    lessons: { stop: { attempts: 2, bestScore: 83, lastScore: 83, status: 'completed' } },
    studyLessons: { 'manual-fundamentos': { status: 'studied', lastViewedAt: 10, studiedAt: 20 } },
    history: [{ id: 'prior-practice', lessonId: 'stop', at: 20, score: 83, status: 'completed', exerciseCompleted: true }], integral: null };
  const attempt = { id: 'j310-attempt-1', at: 1234, questions: [{ id: 'GUIA-1', prompt: 'Pregunta', options: [{ id: 'A', text: 'Sí' }, { id: 'B', text: 'No' }, { id: 'C', text: 'Quizá' }, { id: 'D', text: 'Otro' }], correctOptionId: 'A', explanation: 'Porque lo dice la guía.', category: 'Fundamentos', source: { id: 'manual', title: 'Manual' }, provenance: { type: 'C', label: 'Fuente documental', reason: 'Reformulada' }, page: 3, studyChapterId: 'manual-fundamentos', lessonId: 'transito-elementos' }], answers: { 'GUIA-1': 'A' }, correct: 1, score: 5, passed: false, bankVersion: 'j3.10-1' };
  const recorded = recordTheoryExamAttempt(prior, attempt);
  assert.equal(recorded.history[0].id, 'prior-practice');
  assert.equal(recorded.lessons.stop.attempts, 2);
  assert.equal(recorded.studyLessons['manual-fundamentos'].status, 'studied');
  assert.equal(recorded.theoryExamHistory.length, 1);
  assert.equal(recordTheoryExamAttempt(recorded, attempt).theoryExamHistory.length, 1);
  assert.equal(saveDrivingSchoolProgress(recorded, storage), true);
  const persisted = loadDrivingSchoolProgress(storage);
  assert.equal(persisted.theoryExamHistory[0].questions[0].correctOptionId, 'A');
  assert.equal(persisted.theoryExamHistory[0].questions[0].provenance.label, 'Fuente documental');
  assert.equal(persisted.theoryExamHistory[0].answers['GUIA-1'], 'A');
  assert.equal(persisted.theoryExamHistory[0].bankVersion, 'j3.10-1');
  assert.equal(persisted.history[0].id, 'prior-practice');
});
