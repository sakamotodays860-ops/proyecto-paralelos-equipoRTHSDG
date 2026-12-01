import { STUDY_LESSON_IDS } from '../data/study/StudyGuide.js';

export const DRIVING_SCHOOL_KEY = 'neon-rush-driving-school';
export const DRIVING_SCHOOL_VERSION = 3;
export const EVALUATION_CRITERIA_VERSION = 'b4.4-1';
export const SCHOOL_LESSONS = Object.freeze([
  { id: 'controls', title: 'Controles y frenado', module: 'fundamentals', mode: 'none', description: 'Arranque, dirección y detención en entorno técnico.' },
  { id: 'stop', title: 'PARE', module: 'fundamentals', mode: 'none', description: 'Detención antes de la línea educativa.' },
  { id: 'yield', title: 'CEDA EL PASO', module: 'fundamentals', mode: 'conflict', description: 'Observación y espera ante tráfico simulado.' },
  { id: 'turn', title: 'Giro con direccional', module: 'urban', mode: 'turn-left', description: 'Giro en intersección técnica.' },
  { id: 'intersection', title: 'Intersección', module: 'urban', mode: 'turn-right', description: 'Aproximación y trayectoria por un cruce simulado.' },
  { id: 'roundabout', title: 'Rotonda', module: 'urban', mode: 'roundabout', description: 'Entrada, circulación y salida en rotonda educativa.' },
  { id: 'parking', title: 'Estacionamiento en batería', module: 'parking', mode: 'parking', description: 'Alineación y aseguramiento en plaza sintética.' },
  { id: 'parallel', title: 'Estacionamiento paralelo', module: 'parking', mode: 'parking-parallel', description: 'Maniobra paralela en espacio técnico.' },
  { id: 'reverse', title: 'Estacionamiento en reversa', module: 'parking', mode: 'parking-reverse', description: 'Entrada en reversa en plaza delimitada.' },
  { id: 'cone-parking-battery', title: 'Estacionamiento con conos · batería', module: 'practical', mode: 'cone-parking-battery', description: 'Aproximación y estacionamiento en batería sin tocar los conos.' },
  { id: 'cone-parking-parallel', title: 'Estacionamiento con conos · paralelo', module: 'practical', mode: 'cone-parking-parallel', description: 'Maniobra paralela delimitada por conos.' },
  { id: 'cone-parking-reverse', title: 'Estacionamiento con conos · batería en reversa', module: 'practical', mode: 'cone-parking-reverse', description: 'Entrada marcha atrás en plaza delimitada por conos.' },
  { id: 'cone-slalom', title: 'Zigzag entre conos', module: 'practical', mode: 'cone-slalom', description: 'Sigue los pasos alternos del circuito y llega sin atajos.' },
  { id: 'cone-precision', title: 'Control y precisión de maniobra', module: 'practical', mode: 'cone-precision', description: 'Completa pasillo, curva, reducción de velocidad y detención.' }
]);
export const INTEGRAL_SEQUENCE = Object.freeze(['stop', 'yield', 'turn', 'intersection', 'roundabout', 'parking']);
const LESSON_IDS = new Set(SCHOOL_LESSONS.map((lesson) => lesson.id));
const MAX_HISTORY = 120;

export function createDrivingSchoolProgress() {
  return { version: DRIVING_SCHOOL_VERSION, criteriaVersion: EVALUATION_CRITERIA_VERSION, lessons: {}, studyLessons: {}, history: [], theoryExamHistory: [], integral: null };
}
function normalizeTheoryAttempt(item) {
  if (!item || typeof item !== 'object' || !String(item.id || '').trim()) return null;
  const questions = Array.isArray(item.questions) ? item.questions.filter((question) => question && question.id && question.prompt && Array.isArray(question.options)).map((question) => ({
    id: String(question.id).slice(0, 80), prompt: String(question.prompt).slice(0, 1200),
    options: question.options.filter((option) => option && option.id && typeof option.text === 'string').slice(0, 4).map((option) => ({ id: String(option.id).slice(0, 20), text: option.text.slice(0, 500) })),
    correctOptionId: String(question.correctOptionId || '').slice(0, 20), explanation: String(question.explanation || '').slice(0, 1600),
    category: String(question.category || '').slice(0, 100), source: question.source && typeof question.source === 'object' ? { id: String(question.source.id || '').slice(0, 100), title: String(question.source.title || '').slice(0, 180), agency: String(question.source.agency || '').slice(0, 180), publicationDate: String(question.source.publicationDate || '').slice(0, 50), url: String(question.source.url || '').slice(0, 500), kind: String(question.source.kind || '').slice(0, 60) } : null,
    provenance: question.provenance && typeof question.provenance === 'object' ? { type: String(question.provenance.type || '').slice(0, 30), label: String(question.provenance.label || '').slice(0, 120), reason: String(question.provenance.reason || '').slice(0, 500) } : null,
    page: Number.isInteger(question.page) ? question.page : null, studyChapterId: String(question.studyChapterId || '').slice(0, 100),
    lessonId: String(question.lessonId || '').slice(0, 100)
  })) : [];
  const answers = item.answers && typeof item.answers === 'object' && !Array.isArray(item.answers)
    ? Object.fromEntries(Object.entries(item.answers).filter(([id, value]) => questions.some((question) => question.id === id) && typeof value === 'string').map(([id, value]) => [id, value.slice(0, 20)])) : {};
  const correct = Math.max(0, Math.min(20, Math.floor(Number(item.correct) || 0)));
  return { id: String(item.id).slice(0, 100), at: Number.isFinite(Number(item.at)) ? Number(item.at) : Date.now(),
    questions, answers, correct, incorrect: Math.max(0, questions.length - correct - questions.filter((question) => !answers[question.id]).length),
    unanswered: questions.filter((question) => !answers[question.id]).length,
    score: Math.max(0, Math.min(100, Math.floor(Number(item.score) || 0))), passed: item.passed === true,
    bankVersion: String(item.bankVersion || 'j3.10-1').slice(0, 40) };
}
export function validateDrivingSchoolProgress(input) {
  const result = createDrivingSchoolProgress();
  if (!input || typeof input !== 'object' || Array.isArray(input)) return result;
  for (const [id, raw] of Object.entries(input.lessons || {})) {
    if (!LESSON_IDS.has(id) || !raw || typeof raw !== 'object') continue;
    const attempts = Math.min(10000, Math.max(0, Math.floor(Number(raw.attempts) || 0)));
    const best = Number(raw.bestScore);
    result.lessons[id] = { attempts, bestScore: Number.isFinite(best) ? Math.max(0, Math.min(100, best)) : null,
      lastScore: Number.isFinite(Number(raw.lastScore)) ? Math.max(0, Math.min(100, Number(raw.lastScore))) : null,
      status: ['not-started', 'in-progress', 'completed', 'needs-practice'].includes(raw.status) ? raw.status : 'not-started',
      lastAt: Number.isFinite(Number(raw.lastAt)) ? Number(raw.lastAt) : null };
  }
  for (const [id, raw] of Object.entries(input.studyLessons || {})) {
    if (!STUDY_LESSON_IDS.includes(id) || !raw || typeof raw !== 'object') continue;
    const status = ['viewed', 'studied'].includes(raw.status) ? raw.status : null;
    if (!status) continue;
    result.studyLessons[id] = {
      status,
      lastViewedAt: Number.isFinite(Number(raw.lastViewedAt)) ? Number(raw.lastViewedAt) : null,
      studiedAt: status === 'studied' && Number.isFinite(Number(raw.studiedAt)) ? Number(raw.studiedAt) : null
    };
  }
  result.history = Array.isArray(input.history) ? input.history.filter((item) => item && LESSON_IDS.has(item.lessonId))
    .slice(-MAX_HISTORY).map((item) => ({
      id: String(item.id || '').slice(0, 100), lessonId: item.lessonId,
      at: Number.isFinite(Number(item.at)) ? Number(item.at) : Date.now(),
      durationSeconds: Math.max(0, Math.min(86400, Number(item.durationSeconds) || 0)),
      score: Math.max(0, Math.min(100, Number(item.score) || 0)),
      status: ['completed', 'abandoned', 'failed'].includes(item.status) ? item.status : 'completed',
      exerciseCompleted: item.exerciseCompleted === true,
      criteriaVersion: String(item.criteriaVersion || '').slice(0, 30),
      verifiedRuleEvents: Math.max(0, Math.floor(Number(item.verifiedRuleEvents) || 0)),
      simulatedExerciseEvents: Math.max(0, Math.floor(Number(item.simulatedExerciseEvents) || 0)),
      positiveActions: Math.max(0, Math.floor(Number(item.positiveActions) || 0)),
      eventTypes: Array.isArray(item.eventTypes) ? item.eventTypes.filter((type) => typeof type === 'string').slice(0, 80) : [],
      errors: Array.isArray(item.errors) ? item.errors.filter((type) => typeof type === 'string').slice(0, 40) : [],
      correctActions: Array.isArray(item.correctActions) ? item.correctActions.filter((type) => typeof type === 'string').slice(0, 40) : [],
      conePractice: item.conePractice && typeof item.conePractice === 'object' ? {
        exerciseId: String(item.conePractice.exerciseId || '').slice(0, 80),
        status: ['passed', 'failed'].includes(item.conePractice.status) ? item.conePractice.status : 'failed',
        opportunitiesUsed: Math.max(0, Math.min(2, Math.floor(Number(item.conePractice.opportunitiesUsed) || 0))),
        contactCount: Math.max(0, Math.floor(Number(item.conePractice.contactCount) || 0)),
        conesHit: Array.isArray(item.conePractice.conesHit) ? item.conePractice.conesHit.filter((id) => typeof id === 'string').slice(0, 40) : [],
        successfulAttempt: Math.max(0, Math.min(2, Math.floor(Number(item.conePractice.successfulAttempt) || 0))),
        attemptTimesSeconds: Array.isArray(item.conePractice.attemptTimesSeconds) ? item.conePractice.attemptTimesSeconds.slice(0, 2).map((time) => Math.max(0, Math.min(86400, Number(time) || 0))) : [],
        failureReasons: Array.isArray(item.conePractice.failureReasons) ? item.conePractice.failureReasons.filter((reason) => typeof reason === 'string').slice(0, 2) : []
      } : null
    })) : [];
  const seenExamIds = new Set();
  result.theoryExamHistory = Array.isArray(input.theoryExamHistory) ? input.theoryExamHistory.map(normalizeTheoryAttempt).filter((attempt) => {
    if (!attempt || seenExamIds.has(attempt.id)) return false;
    seenExamIds.add(attempt.id); return true;
  }) : [];
  if (input.integral && typeof input.integral === 'object') {
    const run = input.integral;
    result.integral = { stageIndex: Math.max(0, Math.min(INTEGRAL_SEQUENCE.length, Math.floor(Number(run.stageIndex) || 0))),
      results: Array.isArray(run.results) ? run.results.filter((entry) => entry && LESSON_IDS.has(entry.lessonId)).slice(0, INTEGRAL_SEQUENCE.length).map((entry) => ({
        lessonId: entry.lessonId, score: Math.max(0, Math.min(100, Number(entry.score) || 0)),
        status: entry.status === 'completed' ? 'completed' : 'abandoned',
        exerciseCompleted: entry.exerciseCompleted === true,
        errors: Array.isArray(entry.errors) ? entry.errors.filter((type) => typeof type === 'string').slice(0, 40) : [],
        correctActions: Array.isArray(entry.correctActions) ? entry.correctActions.filter((type) => typeof type === 'string').slice(0, 40) : [],
        observations: Math.max(0, Math.floor(Number(entry.observations) || 0)),
        verifiedRuleEvents: Math.max(0, Math.floor(Number(entry.verifiedRuleEvents) || 0))
      })) : [],
      active: run.active === true, completedAt: Number.isFinite(Number(run.completedAt)) ? Number(run.completedAt) : null };
  }
  return result;
}
export function recordTheoryExamAttempt(progressInput, attemptInput) {
  const progress = validateDrivingSchoolProgress(progressInput);
  const attempt = normalizeTheoryAttempt(attemptInput);
  if (!attempt || !attempt.questions.length || progress.theoryExamHistory.some(({ id }) => id === attempt.id)) return progress;
  progress.theoryExamHistory.push(attempt);
  return progress;
}
export function loadDrivingSchoolProgress(storage = globalThis.localStorage) {
  try {
    const raw = storage && storage.getItem(DRIVING_SCHOOL_KEY);
    if (!raw) return createDrivingSchoolProgress();
    const parsed = JSON.parse(raw);
    if ([0, 1, 2].includes(parsed.version) && parsed.lessons) return validateDrivingSchoolProgress(parsed);
    if (parsed.version !== DRIVING_SCHOOL_VERSION) return createDrivingSchoolProgress();
    return validateDrivingSchoolProgress(parsed);
  } catch { return createDrivingSchoolProgress(); }
}
export function saveDrivingSchoolProgress(progress, storage = globalThis.localStorage) {
  if (!storage) return false;
  try {
    const existing = storage.getItem(DRIVING_SCHOOL_KEY);
    if (existing) {
      try {
        const prior = JSON.parse(existing);
        if (![0, 1, 2, DRIVING_SCHOOL_VERSION].includes(prior.version)) {
          storage.setItem(DRIVING_SCHOOL_KEY + '-recovery-' + String(prior.version).slice(0, 16), existing);
        }
      } catch {
        storage.setItem(DRIVING_SCHOOL_KEY + '-recovery-corrupt', existing.slice(0, 200000));
      }
    }
    storage.setItem(DRIVING_SCHOOL_KEY, JSON.stringify(validateDrivingSchoolProgress(progress))); return true;
  }
  catch { return false; }
}

export function markStudyLessonViewed(progressInput, lessonId, now = Date.now()) {
  if (!STUDY_LESSON_IDS.includes(lessonId)) return validateDrivingSchoolProgress(progressInput);
  const progress = validateDrivingSchoolProgress(progressInput);
  const current = progress.studyLessons[lessonId];
  progress.studyLessons[lessonId] = {
    status: current?.status === 'studied' ? 'studied' : 'viewed',
    lastViewedAt: Number.isFinite(Number(now)) ? Number(now) : Date.now(),
    studiedAt: current?.studiedAt ?? null
  };
  return progress;
}

export function markStudyLessonStudied(progressInput, lessonId, now = Date.now()) {
  if (!STUDY_LESSON_IDS.includes(lessonId)) return validateDrivingSchoolProgress(progressInput);
  const progress = validateDrivingSchoolProgress(progressInput);
  const current = progress.studyLessons[lessonId];
  progress.studyLessons[lessonId] = {
    status: 'studied',
    lastViewedAt: current?.lastViewedAt ?? (Number.isFinite(Number(now)) ? Number(now) : Date.now()),
    studiedAt: Number.isFinite(Number(now)) ? Number(now) : Date.now()
  };
  return progress;
}
export function recordDrivingSchoolResult(progressInput, input, now = Date.now()) {
  const progress = validateDrivingSchoolProgress(progressInput);
  if (!LESSON_IDS.has(input && input.lessonId)) return progress;
  const current = progress.lessons[input.lessonId] || { attempts: 0, bestScore: null, lastScore: null, status: 'not-started', lastAt: null };
  const completed = input.status === 'completed';
  const qualified = completed && input.exerciseCompleted === true;
  const score = Math.max(0, Math.min(100, Number(input.score) || 0));
  progress.lessons[input.lessonId] = { attempts: current.attempts + 1,
    bestScore: qualified ? Math.max(current.bestScore === null ? 0 : current.bestScore, score) : current.bestScore,
    lastScore: completed ? score : current.lastScore,
    status: current.status === 'completed' || (qualified && score >= 70) ? 'completed' : completed ? 'needs-practice' : 'in-progress', lastAt: now };
  progress.history.push({ id: String(input.id || (input.lessonId + '-' + now)).slice(0, 100), lessonId: input.lessonId,
    at: now, durationSeconds: Math.max(0, Number(input.durationSeconds) || 0), score,
    status: input.conePractice?.status === 'failed' ? 'failed' : completed ? 'completed' : 'abandoned', exerciseCompleted: qualified, criteriaVersion: EVALUATION_CRITERIA_VERSION,
    verifiedRuleEvents: Math.max(0, Number(input.verifiedRuleEvents) || 0),
    simulatedExerciseEvents: Math.max(0, Number(input.simulatedExerciseEvents) || 0), positiveActions: Math.max(0, Number(input.positiveActions) || 0),
    eventTypes: Array.isArray(input.eventTypes) ? input.eventTypes.slice(0, 80) : [],
    errors: Array.isArray(input.errors) ? input.errors.filter((type) => typeof type === 'string').slice(0, 40) : [],
    correctActions: Array.isArray(input.correctActions) ? input.correctActions.filter((type) => typeof type === 'string').slice(0, 40) : [],
    conePractice: input.conePractice ? {
      exerciseId: input.conePractice.id, status: input.conePractice.status,
      opportunitiesUsed: input.conePractice.attempts.length,
      contactCount: input.conePractice.attempts.reduce((total, attempt) => total + attempt.contacts.length, 0),
      conesHit: [...new Set(input.conePractice.attempts.flatMap((attempt) => attempt.contacts))],
      successfulAttempt: input.conePractice.status === 'passed' ? input.conePractice.attempts.length : 0,
      attemptTimesSeconds: input.conePractice.attempts.map((attempt) => attempt.elapsedSeconds),
      failureReasons: input.conePractice.attempts.map((attempt) => attempt.failureReason ?? (attempt.contacts?.length ? 'cone-contact' : ''))
    } : null });
  progress.history = progress.history.slice(-MAX_HISTORY);
  return progress;
}
export function moduleProgress(progress, moduleId) {
  const lessons = SCHOOL_LESSONS.filter((lesson) => lesson.module === moduleId);
  const done = lessons.filter((lesson) => progress.lessons[lesson.id] && progress.lessons[lesson.id].status === 'completed').length;
  return { done, total: lessons.length, percent: lessons.length ? Math.round(done / lessons.length * 100) : 0 };
}
export function integralSummary(results) {
  const completed = results.filter((item) => item.status === 'completed');
  return { completed: completed.length, total: INTEGRAL_SEQUENCE.length,
    score: completed.length ? Math.round(completed.reduce((sum, item) => sum + (item.exerciseCompleted === true ? item.score : 0), 0) / INTEGRAL_SEQUENCE.length) : 0,
    needsPractice: completed.some((item) => item.score < 70 || item.exerciseCompleted !== true) || completed.length < INTEGRAL_SEQUENCE.length };
}
